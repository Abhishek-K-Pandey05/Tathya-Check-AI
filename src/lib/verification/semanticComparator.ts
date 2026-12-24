import type { TrustedSource, VerifiedClaim } from "@/types";
import type { ExtractedClaim } from "./claimExtractor";

/**
 * Independent semantic & heuristic claim-to-evidence comparator.
 * Evaluates token overlap, key numbers/years, and negation polarity
 * to avoid blindly trusting or hallucinating verification labels.
 */

const STOPWORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
  "have", "has", "had", "not", "but", "what", "all", "can", "been", "one",
  "our", "out", "their", "there", "they", "which", "when", "who", "will",
  "more", "about", "into", "than", "then", "them", "these", "some", "also",
  "very", "just", "over", "such", "only", "its", "most", "being", "may",
  "could", "would", "should", "during", "between", "after", "before", "under",
]);

const NEGATION_WORDS = new Set([
  "not", "no", "never", "none", "neither", "myth", "false", "incorrect",
  "misconception", "unlikely", "insufficient", "unproven", "contradicts",
  "disproven", "cannot", "without", "failed", "denied",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.%\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

function extractNumbers(text: string): string[] {
  const raw = text.match(/\b\d+(?:[.,]\d+)?%?\b/g) ?? [];
  return raw.map((n) => n.replace(/,/g, ""));
}

function hasNegation(text: string): boolean {
  const words = text.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/);
  return words.some((w) => NEGATION_WORDS.has(w));
}

export function compareClaimWithSources(
  claim: ExtractedClaim,
  sources: TrustedSource[]
): VerifiedClaim {
  if (sources.length === 0) {
    return {
      id: claim.id,
      text: claim.text,
      category: "unverified",
      confidence: 35,
      reasoning:
        "No matching evidence excerpts were retrieved from trusted sources to confirm or refute this claim.",
      sourceIds: [],
    };
  }

  const claimTokens = new Set(tokenize(claim.text));
  const claimNumbers = extractNumbers(claim.text);
  const claimNegated = hasNegation(claim.text);

  let bestScore = 0;
  let bestSource: TrustedSource | null = null;
  let matchingNumbers = 0;
  let conflictingNumbers: string[] = [];
  let polarityConflict = false;

  for (const source of sources) {
    const excerptTokens = new Set(tokenize(source.excerpt));
    if (claimTokens.size === 0 || excerptTokens.size === 0) continue;

    let overlap = 0;
    claimTokens.forEach((tok) => {
      if (excerptTokens.has(tok)) overlap++;
    });

    const recall = overlap / claimTokens.size;
    const weighted = recall * (0.75 + source.authorityWeight * 0.25);

    if (weighted > bestScore) {
      bestScore = weighted;
      bestSource = source;

      const sourceNums = extractNumbers(source.excerpt);
      matchingNumbers = claimNumbers.filter((n) => sourceNums.includes(n)).length;

      // Flag numeric discrepancy if both texts cite distinct non-year values on the same topic
      const nonYearClaim = claimNumbers.filter((n) => !/^(19|20)\d{2}$/.test(n));
      const nonYearSource = sourceNums.filter((n) => !/^(19|20)\d{2}$/.test(n));
      conflictingNumbers =
        nonYearClaim.length > 0 && nonYearSource.length > 0
          ? nonYearClaim.filter((n) => !nonYearSource.includes(n))
          : [];

      const sourceNegated = hasNegation(source.excerpt);
      polarityConflict = sourceNegated !== claimNegated && recall >= 0.28;
    }
  }

  if (!bestSource || bestScore < 0.22) {
    return {
      id: claim.id,
      text: claim.text,
      category: "unverified",
      confidence: Math.round(Math.max(28, bestScore * 100 + 18)),
      reasoning:
        "Retrieved source excerpts do not contain enough overlapping factual evidence to verify this claim conclusively.",
      sourceIds: bestSource ? [bestSource.id] : [],
    };
  }

  if (polarityConflict && (bestScore >= 0.3 || conflictingNumbers.length > 0)) {
    return {
      id: claim.id,
      text: claim.text,
      category: "contradicted",
      confidence: Math.min(91, Math.round(58 + bestScore * 38)),
      reasoning: `Evidence from ${bestSource.name} contains contradicting language or framing relative to this claim.`,
      contradictionNote:
        conflictingNumbers.length > 0
          ? `Numeric difference detected (${conflictingNumbers.join(", ")}) compared to the retrieved excerpt.`
          : "Polarity conflict detected between the AI claim and the retrieved source excerpt.",
      sourceIds: [bestSource.id],
    };
  }

  if (conflictingNumbers.length > 0 && bestScore >= 0.34 && matchingNumbers === 0) {
    return {
      id: claim.id,
      text: claim.text,
      category: "contradicted",
      confidence: Math.min(86, Math.round(55 + bestScore * 32)),
      reasoning: `The retrieved excerpt from ${bestSource.name} reports different numerical figures than stated in this claim.`,
      contradictionNote: `Claim figure(s) ${conflictingNumbers.join(", ")} were not matched in the source excerpt.`,
      sourceIds: [bestSource.id],
    };
  }

  if (bestScore >= 0.36) {
    return {
      id: claim.id,
      text: claim.text,
      category: "supported",
      confidence: Math.min(94, Math.round(58 + bestScore * 42 + matchingNumbers * 5)),
      reasoning: `Aligned with retrieved evidence excerpt from ${bestSource.name} (${Math.round(bestScore * 100)}% weighted overlap).`,
      sourceIds: [bestSource.id],
    };
  }

  return {
    id: claim.id,
    text: claim.text,
    category: "unverified",
    confidence: Math.round(40 + bestScore * 40),
    reasoning: `Partial topical match found in ${bestSource.name}, but insufficient direct evidence to fully confirm or contradict the claim.`,
    sourceIds: [bestSource.id],
  };
}
