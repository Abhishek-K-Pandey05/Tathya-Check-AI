/**
 * Independent NLP-based Claim Extractor.
 * Splits an AI-generated answer into atomic factual assertions,
 * filters conversational filler/opinions, and ranks claims by verifiability.
 */

export interface ExtractedClaim {
  id: string;
  text: string;
  hasNumber: boolean;
  hasDate: boolean;
  entityHints: string[];
  verifiabilityScore: number;
}

const FILLER_PREFIXES = [
  "in summary",
  "overall",
  "it is worth noting",
  "generally speaking",
  "as an ai",
  "i hope this helps",
  "feel free to",
  "let me know",
  "here is a",
  "here are some",
  "sure,",
  "certainly,",
];

const FACTUAL_VERBS = /\b(is|are|was|were|has|have|had|became|landed|launched|founded|established|increased|decreased|reached|accounts|causes|contains|remains|requires|sets|targets|uses|operates|published|reported|estimated|measured)\b/i;

function splitSentences(text: string): string[] {
  // Normalize bullets and markdown formatting into clean sentences
  const cleaned = text
    .replace(/\r\n/g, "\n")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Protect common abbreviations before splitting on punctuation
  const protectedText = cleaned
    .replace(/\b(Dr|Mr|Mrs|Ms|Prof|vs|etc|e\.g|i\.e|U\.S|U\.K|St|No|Fig)\./gi, "$1__DOT__");

  return protectedText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/__DOT__/g, ".").trim())
    .filter((s) => s.length >= 24 && s.length <= 360);
}

function extractEntityHints(sentence: string): string[] {
  const matches = sentence.match(/\b([A-Z][a-zA-Z0-9-]+(?:\s+[A-Z][a-zA-Z0-9-]+){0,2}|[A-Z]{2,6})\b/g) ?? [];
  const stop = new Set(["The", "This", "That", "These", "Those", "However", "Moreover", "Therefore", "According", "In", "On", "At", "For", "While", "Although"]);
  return Array.from(new Set(matches.filter((m) => !stop.has(m)))).slice(0, 6);
}

export function extractClaims(answerText: string, maxClaims = 8): ExtractedClaim[] {
  const sentences = splitSentences(answerText);
  const scored: ExtractedClaim[] = [];

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const lower = sentence.toLowerCase();

    if (sentence.endsWith("?")) continue;
    if (FILLER_PREFIXES.some((prefix) => lower.startsWith(prefix))) continue;

    const hasNumber = /\b\d+(?:[.,]\d+)?%?\b/.test(sentence);
    const hasDate = /\b(19|20)\d{2}\b|\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(sentence);
    const hasFactualVerb = FACTUAL_VERBS.test(sentence);
    const entityHints = extractEntityHints(sentence);

    let score = 0.25;
    if (hasFactualVerb) score += 0.25;
    if (hasNumber) score += 0.22;
    if (hasDate) score += 0.16;
    if (entityHints.length > 0) score += Math.min(0.22, entityHints.length * 0.08);
    if (/\b(always|never|only|proof|proven|scientists agree)\b/i.test(sentence)) score += 0.08;

    // Slightly downweight purely subjective wording
    if (/\b(might|could possibly|some people believe|subjective|opinion)\b/i.test(sentence) && !hasNumber) {
      score -= 0.12;
    }

    if (score >= 0.45) {
      scored.push({
        id: `claim-${i + 1}`,
        text: sentence,
        hasNumber,
        hasDate,
        entityHints,
        verifiabilityScore: Math.min(1, Number(score.toFixed(2))),
      });
    }
  }

  // Fallback: if strict filtering yields nothing, take the top non-empty sentences
  if (scored.length === 0 && sentences.length > 0) {
    return sentences.slice(0, Math.min(4, sentences.length)).map((text, idx) => ({
      id: `claim-${idx + 1}`,
      text,
      hasNumber: /\d/.test(text),
      hasDate: /\b(19|20)\d{2}\b/.test(text),
      entityHints: extractEntityHints(text),
      verifiabilityScore: 0.45,
    }));
  }

  return scored
    .sort((a, b) => b.verifiabilityScore - a.verifiabilityScore)
    .slice(0, maxClaims)
    .sort((a, b) => Number(a.id.split("-")[1]) - Number(b.id.split("-")[1]));
}
