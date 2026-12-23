import { MODELS, getModel } from "./catalog";
import {
  COMMIT_DISCOUNT,
  ROUTING_SHARE,
  eligibleModels,
  planCost,
  type PlanPart,
} from "./levers";
import type {
  LeverKey,
  LeverStep,
  LineResult,
  ModelSpec,
  OptionRank,
  WorkloadLine,
  WorkloadResult,
} from "./types";

const NONE = { caching: false, batch: false };

interface BaseChoice {
  lever: "downgrade" | "routing" | null;
  plan: PlanPart[];
  cost: number;
  detail: string;
}

function routingTarget(line: WorkloadLine): ModelSpec | null {
  const candidates = MODELS.filter(
    (model) => model.size === "small" && model.tiers[line.task] !== null,
  );
  const ranked = candidates
    .map((model) => ({
      model,
      cost: planCost([{ model, share: 1 }], line, NONE),
    }))
    .sort((a, b) => a.cost - b.cost);
  return ranked[0]?.model ?? null;
}

function chooseBase(
  line: WorkloadLine,
  current: ModelSpec,
  currentCost: number,
): BaseChoice {
  let best: BaseChoice = {
    lever: null,
    plan: [{ model: current, share: 1 }],
    cost: currentCost,
    detail: "",
  };

  const cheapest = eligibleModels(line.task, line.quality)
    .map((model) => ({
      model,
      cost: planCost([{ model, share: 1 }], line, NONE),
    }))
    .sort((a, b) => a.cost - b.cost)[0];

  if (cheapest && cheapest.model.id !== current.id && cheapest.cost < best.cost) {
    best = {
      lever: "downgrade",
      plan: [{ model: cheapest.model, share: 1 }],
      cost: cheapest.cost,
      detail: `Move all traffic to ${cheapest.model.name}`,
    };
  }

  if (line.quality !== "frontier") {
    const target = routingTarget(line);
    if (target && target.id !== current.id) {
      const share = ROUTING_SHARE[line.task];
      const plan: PlanPart[] = [
        { model: current, share: 1 - share },
        { model: target, share },
      ];
      const cost = planCost(plan, line, NONE);
      if (cost < best.cost) {
        best = {
          lever: "routing",
          plan,
          cost,
          detail: `Send ${Math.round(share * 100)}% of easy requests to ${target.name}`,
        };
      }
    }
  }

  return best;
}

export function analyzeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const currentCost = planCost([{ model: current, share: 1 }], line, NONE);
  const base = chooseBase(line, current, currentCost);

  const afterModel = base.cost;
  const afterCache = planCost(base.plan, line, {
    caching: true,
    batch: false,
  });
  const afterBatch = planCost(base.plan, line, { caching: true, batch: true });
  const optimisedCost = afterBatch * (1 - COMMIT_DISCOUNT);

  const steps: LeverStep[] = [];
  if (base.lever) {
    steps.push({
      lever: base.lever,
      saving: currentCost - afterModel,
      costAfter: afterModel,
      detail: base.detail,
    });
  }
  steps.push(
    {
      lever: "caching",
      saving: afterModel - afterCache,
      costAfter: afterCache,
      detail: "Cache the repeated prefix on the recommended model",
    },
    {
      lever: "batch",
      saving: afterCache - afterBatch,
      costAfter: afterBatch,
      detail: "Batch the share of traffic that can wait 24 hours",
    },
    {
      lever: "commitment",
      saving: afterBatch - optimisedCost,
      costAfter: optimisedCost,
      detail: "Flat 20% committed-capacity discount on remaining spend",
    },
  );

  return {
    lineId: line.id,
    currentCost,
    optimisedCost,
    savings: currentCost - optimisedCost,
    plan: base.plan.map((part) => ({
      modelId: part.model.id,
      share: part.share,
    })),
    steps,
  };
}

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyzeLine);
  const byLever: Record<LeverKey, number> = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    commitment: 0,
  };

  for (const result of results) {
    for (const step of result.steps) byLever[step.lever] += step.saving;
  }

  const currentMonthly = results.reduce((s, r) => s + r.currentCost, 0);
  const optimisedMonthly = results.reduce((s, r) => s + r.optimisedCost, 0);
  const monthlySavings = currentMonthly - optimisedMonthly;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever,
    band:
      monthlySavings > 1000 ? "high" : monthlySavings < 50 ? "low" : "medium",
  };
}

export function rankOptions(line: WorkloadLine, limit = 3): OptionRank[] {
  return eligibleModels(line.task, line.quality)
    .map((model) => ({
      modelId: model.id,
      name: model.name,
      provider: model.provider,
      tier: model.tiers[line.task] as 1 | 2 | 3,
      monthlyCost: planCost([{ model, share: 1 }], line, {
        caching: true,
        batch: true,
      }),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, limit);
}