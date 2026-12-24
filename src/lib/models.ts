import type {
  AIModelInfo,
  SourceAuthorityTier,
  SubscriptionPlan,
  VerificationStageInfo,
} from "@/types";

export const AI_MODELS: AIModelInfo[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    provider: "OpenAI",
    tagline: "GPT-4o / General reasoning",
    badgeColor: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30",
    accentHex: "#10B981",
    envKey: "OPENAI_API_KEY",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    provider: "Google DeepMind",
    tagline: "Multimodal & synthesis",
    badgeColor: "from-blue-500/20 to-cyan-500/10 border-blue-500/30",
    accentHex: "#3B82F6",
    envKey: "GEMINI_API_KEY",
  },
  {
    id: "claude",
    name: "Claude",
    provider: "Anthropic",
    tagline: "Long-context analysis",
    badgeColor: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
    accentHex: "#F59E0B",
    envKey: "ANTHROPIC_API_KEY",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    provider: "DeepSeek AI",
    tagline: "Open-weight reasoning",
    badgeColor: "from-indigo-500/20 to-blue-500/10 border-indigo-500/30",
    accentHex: "#6366F1",
    envKey: "DEEPSEEK_API_KEY",
  },
  {
    id: "grok",
    name: "Grok",
    provider: "xAI",
    tagline: "Real-time & direct answers",
    badgeColor: "from-slate-400/20 to-zinc-500/10 border-slate-400/30",
    accentHex: "#E2E8F0",
    envKey: "XAI_API_KEY",
  },
  {
    id: "meta",
    name: "Meta AI",
    provider: "Meta (Llama)",
    tagline: "Open-source Llama family",
    badgeColor: "from-sky-500/20 to-cyan-500/10 border-sky-500/30",
    accentHex: "#06B6D4",
    envKey: "META_AI_API_KEY",
  },
];

export const AI_MODEL_MAP = Object.fromEntries(
  AI_MODELS.map((m) => [m.id, m])
) as Record<AIModelInfo["id"], AIModelInfo>;

export const VERIFICATION_STAGES: VerificationStageInfo[] = [
  {
    id: 1,
    title: "Extracting important claims from the AI-generated answer",
    detail: "Tokenizing sentences and isolating verifiable factual assertions, dates, figures, and entities.",
  },
  {
    id: 2,
    title: "Searching relevant information from trusted sources",
    detail: "Generating claim-specific queries prioritizing government, institutional, and academic domains.",
  },
  {
    id: 3,
    title: "Retrieving information from official websites and research publications",
    detail: "Collecting evidence excerpts, publication metadata, and canonical source references.",
  },
  {
    id: 4,
    title: "Comparing AI-generated claims with verified information",
    detail: "Running independent semantic overlap and factual alignment checks per individual claim.",
  },
  {
    id: 5,
    title: "Analysing contradictions, outdated information and unsupported claims",
    detail: "Detecting numeric mismatches, negation conflicts, temporal drift, and missing citations.",
  },
  {
    id: 6,
    title: "Calculating the final reliability score",
    detail: "Weighting claim support ratios by source authority tiers and generating the final report.",
  },
];

export const SOURCE_TIER_META: Record<
  SourceAuthorityTier,
  { label: string; weight: number; className: string }
> = {
  government: {
    label: "Government",
    weight: 1.0,
    className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  official: {
    label: "Official Org",
    weight: 0.96,
    className: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  },
  academic: {
    label: "Academic",
    weight: 0.95,
    className: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  news: {
    label: "Verified News",
    weight: 0.85,
    className: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  reference: {
    label: "Reference",
    weight: 0.78,
    className: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  },
};

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    priceMonthlyInr: 99,
    priceLabel: "₹99",
    description: "Ideal for students and individual researchers verifying AI answers weekly.",
    canDownloadPdf: true,
    monthlyLimitLabel: "50 verifications / month",
    features: [
      "50 claim-level verifications per month",
      "Access to all 6 AI models",
      "Downloadable PDF verification reports",
      "Supported, Contradicted & Unverified breakdown",
      "30-day verification history archive",
      "Trusted source links & authority tags",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthlyInr: 299,
    priceLabel: "₹299",
    description: "Best for professionals, journalists, analysts, and educators who need high confidence.",
    highlighted: true,
    badge: "Most Popular",
    canDownloadPdf: true,
    monthlyLimitLabel: "300 verifications / month",
    features: [
      "300 claim-level verifications per month",
      "Priority academic & government source search",
      "Branded Detailed PDF Report exports",
      "Advanced contradiction & numeric conflict detection",
      "Unlimited searchable verification history",
      "Side-by-side multi-model readiness",
      "Priority email support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    priceMonthlyInr: 599,
    priceLabel: "₹599",
    description: "Built for teams, legal/compliance workflows, and high-volume verification pipelines.",
    canDownloadPdf: true,
    monthlyLimitLabel: "Unlimited verifications",
    features: [
      "Unlimited claim-level verifications",
      "API access & webhook integration keys",
      "Executive PDF Reports with full audit trail",
      "Custom trusted domain allow-lists",
      "Team workspace & shared history library",
      "Dedicated SLA & priority verification queue",
      "24/7 priority support",
    ],
  },
];

export const FREE_TIER_SUMMARY = {
  id: "free" as const,
  name: "Free",
  priceLabel: "₹0",
  monthlyLimitLabel: "5 basic verifications / day",
  features: [
    "Basic answer verification across 6 AI models",
    "Overall reliability score & claim breakdown",
    "View trusted source references online",
  ],
  limitations: [
    "Downloadable detailed PDF reports require Basic, Pro, or Premium",
    "Limited daily verification quota",
  ],
};

export function getScoreTone(score: number): {
  label: string;
  color: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  stroke: string;
} {
  if (score >= 75) {
    return {
      label: "High Reliability",
      color: "emerald",
      textClass: "text-emerald-400",
      bgClass: "bg-emerald-500/15",
      borderClass: "border-emerald-500/30",
      stroke: "#10B981",
    };
  }
  if (score >= 45) {
    return {
      label: "Moderate / Mixed",
      color: "amber",
      textClass: "text-amber-400",
      bgClass: "bg-amber-500/15",
      borderClass: "border-amber-500/30",
      stroke: "#F59E0B",
    };
  }
  return {
    label: "Low Reliability",
    color: "red",
    textClass: "text-red-400",
    bgClass: "bg-red-500/15",
    borderClass: "border-red-500/30",
    stroke: "#EF4444",
  };
}
