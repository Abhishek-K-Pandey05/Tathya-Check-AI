export type AIModelId =
  | "chatgpt"
  | "gemini"
  | "claude"
  | "deepseek"
  | "grok"
  | "meta";

export interface AIModelInfo {
  id: AIModelId;
  name: string;
  provider: string;
  tagline: string;
  badgeColor: string;
  accentHex: string;
  envKey: string;
}

export type ClaimCategory = "supported" | "contradicted" | "unverified";

export type SourceAuthorityTier =
  | "government"
  | "official"
  | "academic"
  | "news"
  | "reference";

export interface TrustedSource {
  id: string;
  name: string;
  domain: string;
  url: string;
  tier: SourceAuthorityTier;
  excerpt: string;
  publishedDate?: string;
  authorityWeight: number;
  isSample?: boolean;
}

export interface VerifiedClaim {
  id: string;
  text: string;
  category: ClaimCategory;
  confidence: number; // 0-100
  reasoning: string;
  sourceIds: string[];
  contradictionNote?: string;
}

export type DataMode = "live" | "sample" | "hybrid";

export interface VerificationStageInfo {
  id: number;
  title: string;
  detail: string;
}

export interface StageExecutionLog {
  stageId: number;
  durationMs: number;
  summary: string;
  status: "completed" | "warning";
}

export interface ScoreBreakdown {
  supportedCount: number;
  contradictedCount: number;
  unverifiedCount: number;
  totalClaims: number;
  averageAuthority: number;
  formulaNote: string;
}

export interface VerificationReport {
  id: string;
  question: string;
  modelId: AIModelId;
  modelName: string;
  aiAnswer: string;
  reliabilityScore: number; // 0-100
  verdictLabel: string;
  conclusion: string;
  claims: VerifiedClaim[];
  sources: TrustedSource[];
  breakdown: ScoreBreakdown;
  stageLogs: StageExecutionLog[];
  dataMode: DataMode;
  dataModeNotice: string;
  verifiedAt: string; // ISO string
}

export type PlanId = "free" | "basic" | "pro" | "premium";

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  priceMonthlyInr: number;
  priceLabel: string;
  description: string;
  highlighted?: boolean;
  badge?: string;
  canDownloadPdf: boolean;
  monthlyLimitLabel: string;
  features: string[];
  limitations?: string[];
}

export interface DemoUserAccount {
  id: string;
  name: string;
  email: string;
  plan: PlanId;
  isSignedIn: boolean;
  joinedAt: string;
}

export interface ApiStatusInfo {
  configuredModels: AIModelId[];
  liveSearchProvider: "tavily" | "serper" | "open-reference" | "none";
  defaultMode: DataMode;
}

export interface SampleScenario {
  id: string;
  category: string;
  question: string;
  defaultModelId: AIModelId;
  answersByModel?: Partial<Record<AIModelId, string>>;
  aiAnswer: string;
  reliabilityScore: number;
  verdictLabel: string;
  conclusion: string;
  claims: VerifiedClaim[];
  sources: TrustedSource[];
}
