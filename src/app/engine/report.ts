import { analyzeWorkload, rankOptions } from "./analyze";
import { getModel } from "./catalog";
import { QUALITY_LABELS, TASK_LABELS, TIER_LABELS } from "./labels";
import { CACHE_HIT_RATE, COMMIT_DISCOUNT, ROUTING_SHARE } from "./levers";
import { PRICED_ON } from "./meta";
import type {
  LeverKey,
  LeverStep,
  LineResult,
  OptionRank,
  PlanSegment,
  QualityNeed,
  TaskType,
  WorkloadLine,
  WorkloadResult,
} from "./types";

export interface ReportOption extends OptionRank {
  tierLabel: string;
  tradeoff: string;
  isCurrent: boolean;
}

export interface ReportLine {
  lineId: string;
  title: string;
  task: TaskType;
  quality: QualityNeed;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  currentModelId: string;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  plan: PlanSegment[];
  steps: LeverStep[];
  reason: string;
  options: ReportOption[];
}

export interface ReportData {
  version: 1;
  pricedOn: string;
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: Record<LeverKey, number>;
  band: WorkloadResult["band"];
  unverifiedPrices: boolean;
  assumptions: {
    commitDiscount: number;
    cacheHitRate: number;
    routingShares: Record<TaskType, number>;
  };
  lines: ReportLine[];
}

function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

function reasonFor(line: WorkloadLine, result: LineResult): string {
  const modelStep = result.steps.find(
    (step) => step.lever === "downgrade" || step.lever === "routing",
  );
  const task = TASK_LABELS[line.task].toLowerCase();
  const quality = QUALITY_LABELS[line.quality];

  if (modelStep?.lever === "downgrade") {
    const target = getModel(result.plan[0].modelId);
    return `Your quality bar ("${quality}") for ${task} is met by ${target.name}, which cuts the model bill by ${percent(modelStep.saving, result.currentCost)}% before any other lever.`;
  }

  if (modelStep?.lever === "routing") {
    const easy = result.plan.find((part) => part.modelId !== line.modelId);
    const target = getModel(easy?.modelId ?? line.modelId);
    const share = Math.round((easy?.share ?? 0) * 100);
    return `About ${share}% of ${task} requests are simple enough for ${target.name}. Routing them there and keeping the rest on ${getModel(line.modelId).name} saves ${percent(modelStep.saving, result.currentCost)}% of the model bill.`;
  }

  return "You are already on the cheapest model that meets your quality bar, so what remains comes from caching, batching and committed capacity.";
}

function tradeoffFor(option: OptionRank, line: WorkloadLine): string {
  if (option.modelId === line.modelId) {
    return "Your current model, shown for comparison.";
  }

  const current = getModel(line.modelId);
  const model = getModel(option.modelId);
  const currentTier = current.tiers[line.task] ?? 3;
  const notes: string[] = [];

  if (option.tier > currentTier) {
    notes.push("Sits below your current model's quality tier for this task.");
  } else if (option.tier === currentTier) {
    notes.push("Same quality tier as your current model for this task.");
  } else {
    notes.push("Higher quality tier than your current model for this task.");
  }

  if (model.batchDiscount === null && line.batchShare > 0) {
    notes.push("No batch discount, so waiting traffic pays full price.");
  }
  if (!model.verified) notes.push("Price is pending a fresh check.");

  return notes.join(" ");
}

export function buildReport(lines: WorkloadLine[]): ReportData {
  const result = analyzeWorkload(lines);
  const used = new Set<string>();

  const reportLines: ReportLine[] = lines.map((line, index) => {
    const lineResult = result.lines[index];
    const current = getModel(line.modelId);

    const options: ReportOption[] = rankOptions(line).map((option) => ({
      ...option,
      tierLabel: TIER_LABELS[option.tier],
      tradeoff: tradeoffFor(option, line),
      isCurrent: option.modelId === line.modelId,
    }));

    used.add(line.modelId);
    lineResult.plan.forEach((part) => used.add(part.modelId));
    options.forEach((option) => used.add(option.modelId));

    return {
      lineId: line.id,
      title: `${TASK_LABELS[line.task]} on ${current.name}`,
      task: line.task,
      quality: line.quality,
      requestsPerMonth: line.requestsPerMonth,
      inputTokens: line.inputTokens,
      outputTokens: line.outputTokens,
      currentModelId: line.modelId,
      currentCost: lineResult.currentCost,
      optimisedCost: lineResult.optimisedCost,
      savings: lineResult.savings,
      plan: lineResult.plan,
      steps: lineResult.steps,
      reason: reasonFor(line, lineResult),
      options,
    };
  });

  return {
    version: 1,
    pricedOn: PRICED_ON,
    currentMonthly: result.currentMonthly,
    optimisedMonthly: result.optimisedMonthly,
    monthlySavings: result.monthlySavings,
    annualSavings: result.annualSavings,
    byLever: result.byLever,
    band: result.band,
    unverifiedPrices: [...used].some((id) => !getModel(id).verified),
    assumptions: {
      commitDiscount: COMMIT_DISCOUNT,
      cacheHitRate: CACHE_HIT_RATE,
      routingShares: ROUTING_SHARE,
    },
    lines: reportLines,
  };
}

export function headlineChange(data: ReportData): string | null {
  const top = [...data.lines].sort((a, b) => b.savings - a.savings)[0];
  if (!top) return null;
  const target = top.plan.find((part) => part.modelId !== top.currentModelId);
  if (!target) return null;
  return `${getModel(top.currentModelId).name} → ${getModel(target.modelId).name}`;
}