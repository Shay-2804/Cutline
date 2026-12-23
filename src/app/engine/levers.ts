import { MODELS } from "./catalog";
import type {
  ModelSpec,
  QualityNeed,
  TaskType,
  WorkloadLine,
} from "./types";

export const COMMIT_DISCOUNT = 0.2;
export const CACHE_HIT_RATE = 0.9;

export const ROUTING_SHARE: Record<TaskType, number> = {
  chat: 0.5,
  extraction: 0.8,
  summarisation: 0.6,
  code: 0.3,
  rag: 0.5,
  agentic: 0.2,
};

const TIER_LIMIT: Record<QualityNeed, number> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

export interface PlanPart {
  model: ModelSpec;
  share: number;
}

export interface Switches {
  caching: boolean;
  batch: boolean;
}

interface Volume {
  inputM: number;
  outputM: number;
}

export function volumeOf(line: WorkloadLine): Volume {
  return {
    inputM: (line.requestsPerMonth * line.inputTokens) / 1_000_000,
    outputM: (line.requestsPerMonth * line.outputTokens) / 1_000_000,
  };
}

export function eligibleModels(
  task: TaskType,
  quality: QualityNeed,
): ModelSpec[] {
  return MODELS.filter((model) => {
    const tier = model.tiers[task];
    return tier !== null && tier <= TIER_LIMIT[quality];
  });
}

function segmentCost(
  model: ModelSpec,
  volume: Volume,
  prefixShare: number,
  caching: boolean,
  batched: boolean,
): number {
  const keep =
    batched && model.batchDiscount !== null ? 1 - model.batchDiscount : 1;
  const prefixM = volume.inputM * prefixShare;
  const freshM = volume.inputM - prefixM;
  const output = volume.outputM * model.outputPerM * keep;
  const fresh = freshM * model.inputPerM * keep;
  const plainPrefix = prefixM * model.inputPerM * keep;

  if (!caching || model.cacheReadPerM === null || prefixM === 0) {
    return output + fresh + plainPrefix;
  }

  const missRate = model.cacheWritePerM ?? model.inputPerM;
  const blended =
    CACHE_HIT_RATE * model.cacheReadPerM + (1 - CACHE_HIT_RATE) * missRate;
  const cacheKeep = batched && !model.batchStacksWithCache ? 1 : keep;
  const cachedPrefix = prefixM * blended * cacheKeep;

  return output + fresh + Math.min(plainPrefix, cachedPrefix);
}

export function planCost(
  plan: PlanPart[],
  line: WorkloadLine,
  switches: Switches,
): number {
  const volume = volumeOf(line);
  const batchShare = switches.batch ? line.batchShare : 0;

  return plan.reduce((total, part) => {
    const scaled: Volume = {
      inputM: volume.inputM * part.share,
      outputM: volume.outputM * part.share,
    };
    const live = {
      inputM: scaled.inputM * (1 - batchShare),
      outputM: scaled.outputM * (1 - batchShare),
    };
    const deferred = {
      inputM: scaled.inputM * batchShare,
      outputM: scaled.outputM * batchShare,
    };

    return (
      total +
      segmentCost(part.model, live, line.prefixShare, switches.caching, false) +
      segmentCost(
        part.model,
        deferred,
        line.prefixShare,
        switches.caching,
        true,
      )
    );
  }, 0);
}