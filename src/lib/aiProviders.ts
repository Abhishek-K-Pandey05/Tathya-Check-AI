import type { AIModelId } from "@/types";
import { AI_MODEL_MAP } from "./models";
import { matchSampleScenario } from "./sampleData";

/**
 * Modular AI Provider Adapter layer.
 * Connects to official REST APIs for all 6 AI models when API keys are set
 * in environment variables (.env.local). Gracefully returns clearly labeled
 * demonstration answers when keys are absent.
 */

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

async function callOpenAICompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  question: string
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
      max_tokens: 650,
    }),
  });

  if (!res.ok) {
    throw new Error(`Provider returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? "No response text returned.";
}

async function callGemini(apiKey: string, question: string): Promise<string> {
  const candidates = [
    process.env.GEMINI_MODEL || "gemini-3.8-flash",
    "gemini-flash-lite-latest",
  ];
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
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return (
        data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ??
        "No response text returned."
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

export async function generateAIAnswer(
  modelId: AIModelId,
  question: string
): Promise<{
  answer: string;
  isSample: boolean;
  notice: string;
}> {
  const model = AI_MODEL_MAP[modelId] ?? AI_MODEL_MAP.chatgpt;

  try {
    if (modelId === "chatgpt" && process.env.OPENAI_API_KEY) {
      const answer = await callOpenAICompatible(
        "https://api.openai.com/v1",
        process.env.OPENAI_API_KEY,
        process.env.OPENAI_MODEL || "gpt-4o-mini",
        question
      );
      return { answer, isSample: false, notice: `Live response from ${model.name} (OpenAI API).` };
    }
    if (modelId === "gemini" && process.env.GEMINI_API_KEY) {
      const answer = await callGemini(process.env.GEMINI_API_KEY, question);
      return { answer, isSample: false, notice: `Live response from ${model.name} (Gemini API).` };
    }
    if (modelId === "claude" && process.env.ANTHROPIC_API_KEY) {
      const answer = await callAnthropic(process.env.ANTHROPIC_API_KEY, question);
      return { answer, isSample: false, notice: `Live response from ${model.name} (Anthropic API).` };
    }
    if (modelId === "deepseek" && process.env.DEEPSEEK_API_KEY) {
      const answer = await callOpenAICompatible(
        "https://api.deepseek.com/v1",
        process.env.DEEPSEEK_API_KEY,
        process.env.DEEPSEEK_MODEL || "deepseek-chat",
        question
      );
      return { answer, isSample: false, notice: `Live response from ${model.name} (DeepSeek API).` };
    }
    if (modelId === "grok" && process.env.XAI_API_KEY) {
      const answer = await callOpenAICompatible(
        "https://api.x.ai/v1",
        process.env.XAI_API_KEY,
        process.env.XAI_MODEL || "grok-3-mini",
        question
      );
      return { answer, isSample: false, notice: `Live response from ${model.name} (xAI API).` };
    }
    if (modelId === "meta" && process.env.META_AI_API_KEY) {
      const answer = await callOpenAICompatible(
        process.env.META_AI_BASE_URL || "https://api.groq.com/openai/v1",
        process.env.META_AI_API_KEY,
        process.env.META_AI_MODEL || "openai/gpt-oss-120b",
        question
      );
      return { answer, isSample: false, notice: `Live response from ${model.name} (Groq API).` };
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown API error";
    const sample = matchSampleScenario(question);
    if (sample) {
      return {
        answer: sample.aiAnswer,
        isSample: true,
        notice: `${model.name} API call failed (${msg}). Falling back to clearly labeled Sample Demo Data.`,
      };
    }
    return {
      answer: `[Sample Demo Placeholder] The live ${model.name} API call returned an error (${msg}). Please verify your ${model.envKey} configuration in .env.local or select one of the curated sample questions to preview the full claim verification workflow.`,
      isSample: true,
      notice: `API error (${msg}) — sample mode active.`,
    };
  }

  // No API key configured for this model -> transparent Sample Demo Mode
  const sample = matchSampleScenario(question);
  if (sample) {
    return {
      answer: sample.aiAnswer,
      isSample: true,
      notice: `Sample Demo Answer — Set ${model.envKey} in .env.local for live ${model.name} responses.`,
    };
  }

  return {
    answer: `Live API key (${model.envKey}) is not configured for ${model.name}, so Tathya Check is running in Sample Demo Mode for custom prompts. You can click "Verify Answer" below to test the real local NLP Claim Extractor on this text, or pick one of the curated sample questions (Chandrayaan-3, Health Myths, Paris Agreement, or RBI Inflation) to inspect a full claim-by-claim verification report with canonical official source portals. Add ${model.envKey} and TAVILY_API_KEY in .env.local to unlock live answers and real-time web verification.`,
    isSample: true,
    notice: `Sample Demo Mode — ${model.envKey} is not configured.`,
  };
}
