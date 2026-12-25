import type { AIModelId } from "@/types";
import { AI_MODEL_MAP } from "./models";
import { matchSampleScenario } from "./sampleData";

/**
 * Modular AI Provider Adapter layer.
 * Connects to official REST APIs for all 6 AI models when API keys are set
 * in environment variables (.env.local). When a model's key is missing or
 * its API call fails:
 *  1. Attempts local open-weight inference via Ollama (OLLAMA_BASE_URL) for
 *     open-weight models (DeepSeek, Meta/Llama) or when OLLAMA_MODEL is set.
 *  2. Automatically falls back to another working configured live cloud
 *     provider, transparently labeling which provider generated the answer.
 *  3. Falls back to clearly labeled Sample Demo Data if no live/local model
 *     can be reached.
 */

const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/v1";

// Ordered to try fast, reliable providers first during auto-fallback
const FALLBACK_ORDER: AIModelId[] = [
  "meta",
  "gemini",
  "chatgpt",
  "claude",
  "deepseek",
  "grok",
];

// Assign distinct hosted models on Groq/OpenAI-compatible fallback so that
// comparing multiple slots side-by-side never returns duplicate responses from
// the exact same model weights when direct API keys fail or are missing.
const DISTINCT_GROQ_FALLBACK_MODEL: Partial<Record<AIModelId, string>> = {
  chatgpt: "openai/gpt-oss-20b",
  claude: "qwen/qwen3.8-27b",
  grok: "allam-2-7b",
};

export function getConfiguredModelIds(): AIModelId[] {
  const configured: AIModelId[] = [];
  if (process.env.OPENAI_API_KEY) configured.push("chatgpt");
  if (process.env.GEMINI_API_KEY) configured.push("gemini");
  if (process.env.ANTHROPIC_API_KEY) configured.push("claude");
  if (process.env.DEEPSEEK_API_KEY) configured.push("deepseek");
  if (process.env.XAI_API_KEY) configured.push("grok");
  if (process.env.META_AI_API_KEY) configured.push("meta");
  return configured;
}

function stripThinkTags(text: string): string {
  // Remove completed <think>...</think> blocks and any truncated trailing <think> block
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .trim();
}

async function callOpenAICompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  question: string,
  timeoutMs = 20_000
): Promise<string> {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "Answer the user's question clearly and concisely with concrete factual statements, dates, and numbers where relevant.",
        },
        { role: "user", content: question },
      ],
      temperature: 0.4,
      max_tokens: 1800,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`Provider returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
  const cleaned = stripThinkTags(raw);
  if (!cleaned) {
    throw new Error(`Model ${model} returned an empty response`);
  }
  return cleaned;
}

async function callGemini(
  apiKey: string,
  question: string,
  timeoutMs = 12_000
): Promise<string> {
  const candidates = process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL, "gemini-flash-lite-latest"]
    : ["gemini-flash-lite-latest", "gemini-3.8-flash"];
  let lastStatus = 0;

  for (const modelName of candidates) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Answer clearly and concisely with concrete factual statements:\n\n${question}`,
                },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(timeoutMs),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return (
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() ?? "No response text returned."
      );
    }
    lastStatus = res.status;
    if (res.status !== 404 && res.status !== 503) break;
  }

  throw new Error(`Gemini returned HTTP ${lastStatus}`);
}

async function callAnthropic(apiKey: string, question: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022",
      max_tokens: 650,
      messages: [{ role: "user", content: question }],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Anthropic returned HTTP ${res.status}`);
  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  return (
    data.content
      ?.filter((c) => c.type === "text")
      .map((c) => c.text ?? "")
      .join("")
      .trim() ?? "No response text returned."
  );
}

/**
 * Attempts local open-weight inference via Ollama when running locally.
 * - Matches installed DeepSeek weights for "deepseek"
 * - Matches installed Llama weights for "meta"
 * - Uses OLLAMA_MODEL for any model only if explicitly configured
 */
async function tryCallOllama(
  modelId: AIModelId,
  question: string
): Promise<{ answer: string; modelName: string } | null> {
  // Skip probing localhost Ollama on serverless cloud hosts unless an explicit
  // remote OLLAMA_BASE_URL is configured.
  const isServerless = Boolean(process.env.VERCEL || process.env.NETLIFY);
  if (isServerless && !process.env.OLLAMA_BASE_URL) {
    return null;
  }

  const baseUrl = (
    process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL
  ).replace(/\/$/, "");

  let installed: string[] = [];
  try {
    const probe = await fetch(`${baseUrl}/models`, {
      signal: AbortSignal.timeout(1200),
    });
    if (!probe.ok) return null;
    const data = (await probe.json()) as { data?: Array<{ id?: string }> };
    installed = (data.data ?? [])
      .map((m) => m.id?.trim() ?? "")
      .filter(Boolean);
  } catch {
    return null;
  }

  if (installed.length === 0) return null;

  let chosenModel: string | undefined;
  if (modelId === "deepseek") {
    chosenModel =
      process.env.OLLAMA_DEEPSEEK_MODEL ||
      installed.find((id) => /deepseek/i.test(id));
  } else if (modelId === "meta") {
    chosenModel =
      process.env.OLLAMA_META_MODEL ||
      installed.find((id) => /llama/i.test(id));
  } else if (process.env.OLLAMA_MODEL) {
    chosenModel = process.env.OLLAMA_MODEL;
  }

  if (!chosenModel) return null;

  try {
    const answer = await callOpenAICompatible(
      baseUrl,
      "ollama",
      chosenModel,
      question,
      60_000
    );
    return { answer, modelName: chosenModel };
  } catch {
    return null;
  }
}

function hasApiKeyForModel(modelId: AIModelId): boolean {
  switch (modelId) {
    case "chatgpt":
      return Boolean(process.env.OPENAI_API_KEY);
    case "gemini":
      return Boolean(process.env.GEMINI_API_KEY);
    case "claude":
      return Boolean(process.env.ANTHROPIC_API_KEY);
    case "deepseek":
      return Boolean(process.env.DEEPSEEK_API_KEY);
    case "grok":
      return Boolean(process.env.XAI_API_KEY);
    case "meta":
      return Boolean(process.env.META_AI_API_KEY);
  }
}

async function callDirectCloudProvider(
  modelId: AIModelId,
  question: string
): Promise<{ answer: string; providerLabel: string } | null> {
  if (modelId === "chatgpt" && process.env.OPENAI_API_KEY) {
    const answer = await callOpenAICompatible(
      "https://api.openai.com/v1",
      process.env.OPENAI_API_KEY,
      process.env.OPENAI_MODEL || "gpt-4o-mini",
      question
    );
    return { answer, providerLabel: "OpenAI API" };
  }
  if (modelId === "gemini" && process.env.GEMINI_API_KEY) {
    const answer = await callGemini(process.env.GEMINI_API_KEY, question);
    return { answer, providerLabel: "Gemini API" };
  }
  if (modelId === "claude" && process.env.ANTHROPIC_API_KEY) {
    const answer = await callAnthropic(process.env.ANTHROPIC_API_KEY, question);
    return { answer, providerLabel: "Anthropic API" };
  }
  if (modelId === "deepseek" && process.env.DEEPSEEK_API_KEY) {
    const answer = await callOpenAICompatible(
      "https://api.deepseek.com/v1",
      process.env.DEEPSEEK_API_KEY,
      process.env.DEEPSEEK_MODEL || "deepseek-chat",
      question
    );
    return { answer, providerLabel: "DeepSeek API" };
  }
  if (modelId === "grok" && process.env.XAI_API_KEY) {
    const answer = await callOpenAICompatible(
      "https://api.x.ai/v1",
      process.env.XAI_API_KEY,
      process.env.XAI_MODEL || "grok-3-mini",
      question
    );
    return { answer, providerLabel: "xAI API" };
  }
  if (modelId === "meta" && process.env.META_AI_API_KEY) {
    const answer = await callOpenAICompatible(
      process.env.META_AI_BASE_URL || "https://api.groq.com/openai/v1",
      process.env.META_AI_API_KEY,
      process.env.META_AI_MODEL || "openai/gpt-oss-120b",
      question
    );
    return { answer, providerLabel: "Groq API" };
  }
  return null;
}

export async function generateAIAnswer(
  modelId: AIModelId,
  question: string
): Promise<{
  answer: string;
  isSample: boolean;
  notice: string;
}> {
  const model = AI_MODEL_MAP[modelId] ?? AI_MODEL_MAP.chatgpt;
  const primaryConfigured = hasApiKeyForModel(modelId);
  let primaryError: string | null = null;

  // 1. Try the requested model's direct cloud API when configured
  if (primaryConfigured) {
    try {
      const direct = await callDirectCloudProvider(modelId, question);
      if (direct) {
        return {
          answer: direct.answer,
          isSample: false,
          notice: `Live response from ${model.name} (${direct.providerLabel}).`,
        };
      }
    } catch (error) {
      primaryError =
        error instanceof Error ? error.message : "Unknown API error";
    }
  }

  const reasonText = primaryError
    ? `${model.name} API call failed (${primaryError})`
    : `${model.name} API key (${model.envKey}) is not configured`;

  // 2. Try local open-weight model via Ollama (DeepSeek, Meta/Llama, or explicit OLLAMA_MODEL)
  const localResult = await tryCallOllama(modelId, question);
  if (localResult) {
    return {
      answer: localResult.answer,
      isSample: false,
      notice: `${reasonText} — generated locally via Ollama (${localResult.modelName}).`,
    };
  }

  // 3. For models whose direct key failed/is missing, use a distinct Groq-hosted
  //    model when META_AI_API_KEY points at an OpenAI-compatible Groq endpoint
  //    so side-by-side comparisons receive genuinely different answers.
  const distinctGroqModel = DISTINCT_GROQ_FALLBACK_MODEL[modelId];
  const groqBaseUrl = process.env.META_AI_BASE_URL || "https://api.groq.com/openai/v1";
  if (
    distinctGroqModel &&
    process.env.META_AI_API_KEY &&
    groqBaseUrl.includes("groq.com")
  ) {
    try {
      const answer = await callOpenAICompatible(
        groqBaseUrl,
        process.env.META_AI_API_KEY,
        distinctGroqModel,
        question
      );
      return {
        answer,
        isSample: false,
        notice: `${reasonText} — auto-fallback answered live via Groq (${distinctGroqModel}).`,
      };
    } catch {
      // Fall through to generic fallback chain below
    }
  }

  // 4. Auto-fallback to another working configured live cloud provider (transparently labeled)
  for (const fallbackId of FALLBACK_ORDER) {
    if (fallbackId === modelId || !hasApiKeyForModel(fallbackId)) continue;
    try {
      const fb = await callDirectCloudProvider(fallbackId, question);
      if (fb) {
        const fbModel = AI_MODEL_MAP[fallbackId];
        return {
          answer: fb.answer,
          isSample: false,
          notice: `${reasonText} — auto-fallback answered live by ${fbModel.name} (${fb.providerLabel}).`,
        };
      }
    } catch {
      // Continue trying next configured live provider
    }
  }

  // 5. Final fallback: transparent Sample Demo Mode
  const sample = matchSampleScenario(question);
  if (sample) {
    return {
      answer: sample.aiAnswer,
      isSample: true,
      notice: `${reasonText}. No local Ollama or backup live provider responded — showing clearly labeled Sample Demo Data.`,
    };
  }

  if (primaryError) {
    return {
      answer: `[Sample Demo Placeholder] ${reasonText}, and no local Ollama or backup live provider responded. Please verify your ${model.envKey} configuration in .env.local or select one of the curated sample questions to preview the full claim verification workflow.`,
      isSample: true,
      notice: `API error (${primaryError}) — sample mode active.`,
    };
  }

  return {
    answer: `Live API key (${model.envKey}) is not configured for ${model.name}, and no local Ollama or backup live provider responded. You can click "Verify Answer" below to test the real local NLP Claim Extractor on this text, or pick one of the curated sample questions (Chandrayaan-3, Health Myths, Paris Agreement, or RBI Inflation). Add ${model.envKey}, install Ollama for open-weight models (DeepSeek / Llama), or add TAVILY_API_KEY in .env.local to unlock live answers and real-time web verification.`,
    isSample: true,
    notice: `Sample Demo Mode — ${model.envKey} is not configured.`,
  };
}
