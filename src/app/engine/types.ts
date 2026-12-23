export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type TaskType =
  | "chat"
  | "extraction"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityNeed = "frontier" | "good_enough" | "cheapest";
export type ModelSize = "flagship" | "mid" | "small";
export type Tier = 1 | 2 | 3;
export type TierMap = Record<TaskType, Tier | null>;

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  name: string;
  size: ModelSize;
  inputPerM: number;
  outputPerM: number;
  cacheReadPerM: number | null;
  cacheWritePerM: number | null;
  batchDiscount: number | null;
  batchStacksWithCache: boolean;
  tiers: TierMap;
  verified: boolean;
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  prefixShare: number;
  batchShare: number;
}

export type LeverKey =
  | "downgrade"
  | "routing"
  | "caching"
  | "batch"
  | "commitment";

export interface LeverStep {
  lever: LeverKey;
  saving: number;
  costAfter: number;
  detail: string;
}

export interface PlanSegment {
  modelId: string;
  share: number;
}

export interface LineResult {
  lineId: string;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  plan: PlanSegment[];
  steps: LeverStep[];
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: Record<LeverKey, number>;
  band: "high" | "medium" | "low";
}

export interface OptionRank {
  modelId: string;
  name: string;
  provider: ProviderId;
  tier: Tier;
  monthlyCost: number;
}