import type { ScoreBreakdown, TrustedSource, VerifiedClaim } from "@/types";
import { getScoreTone } from "@/lib/models";

/**
 * Evidence-based reliability scorer.
 * Produces a transparent 0–100 score from claim classifications
 * weighted by retrieved source authority tiers.
 */
export function calculateReliabilityScore(
  claims: VerifiedClaim[],
  sources: TrustedSource[]
): { score: number; verdictLabel: string; breakdown: ScoreBreakdown; conclusion: string } {
  const supportedCount = claims.filter((c) => c.category === "supported").length;
  const contradictedCount = claims.filter((c) => c.category === "contradicted").length;
  const unverifiedCount = claims.filter((c) => c.category === "unverified").length;
  const totalClaims = claims.length || 1;

  const sourceMap = new Map(sources.map((s) => [s.id, s]));
  const avgAuthority =
    sources.length > 0
      ? Number(
          (
            sources.reduce((acc, s) => acc + s.authorityWeight, 0) / sources.length
          ).toFixed(2)
        )
      : 0.7;

  let weightedPoints = 0;
  for (const claim of claims) {
    const linkedSources = claim.sourceIds
      .map((id) => sourceMap.get(id))
      .filter((s): s is TrustedSource => Boolean(s));
    const authority =
      linkedSources.length > 0
        ? linkedSources.reduce((acc, s) => acc + s.authorityWeight, 0) / linkedSources.length
        : avgAuthority;

    if (claim.category === "supported") {
      weightedPoints += 100 * (0.78 + authority * 0.22);
    } else if (claim.category === "unverified") {
      weightedPoints += 48;
    } else {
      // Contradicted claims penalize score heavily
      weightedPoints += Math.max(0, 8 - (claim.confidence / 100) * 12);
    }
  }

  const rawScore = claims.length === 0 ? 50 : weightedPoints / totalClaims;
  // Additional gentle contradiction drag so serious conflicts never look "safe"
  const contradictionPenalty = contradictedCount > 0 ? Math.min(18, contradictedCount * 5) : 0;
  const score = Math.max(0, Math.min(100, Math.round(rawScore - contradictionPenalty)));

  const tone = getScoreTone(score);

  let conclusion: string;
  if (score >= 85 && contradictedCount === 0) {
    conclusion = `Strong factual alignment: ${supportedCount} of ${claims.length} extracted claims are directly supported by high-authority sources with no detected contradictions.`;
  } else if (score >= 70) {
    conclusion = `Generally reliable with minor caveats: ${supportedCount} claim(s) supported, ${unverifiedCount} unverified, and ${contradictedCount} contradicted. Cross-check unverified details before citing formally.`;
  } else if (contradictedCount > 0) {
    conclusion = `Caution advised: ${contradictedCount} claim(s) conflict with retrieved evidence from trusted sources, alongside ${supportedCount} supported and ${unverifiedCount} unverified claim(s).`;
  } else {
    conclusion = `Insufficient verification coverage: ${unverifiedCount} of ${claims.length} claim(s) could not be conclusively verified from the available retrieved sources.`;
  }

  return {
    score,
    verdictLabel: tone.label,
    breakdown: {
      supportedCount,
      contradictedCount,
      unverifiedCount,
      totalClaims: claims.length,
      averageAuthority: avgAuthority,
      formulaNote:
        "Weighted claim score = mean(supported × authority factor, unverified × 0.48, contradicted × penalty) minus contradiction drag.",
    },
    conclusion,
  };
}
