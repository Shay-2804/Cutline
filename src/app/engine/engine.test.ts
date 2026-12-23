import { describe, expect, it } from "vitest";
import { analyzeLine, analyzeWorkload, rankOptions } from "./analyze";
import { getModel } from "./catalog";
import { COMMIT_DISCOUNT, planCost } from "./levers";
import type { WorkloadLine } from "./types";

const baseLine: WorkloadLine = {
  id: "line-1",
  modelId: "anthropic-fable-5-2",
  requestsPerMonth: 100_000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0,
  batchShare: 0,
};

const off = { caching: false, batch: false };

describe("current cost", () => {
  it("prices tokens from per-million rates", () => {
    const model = getModel("anthropic-fable-5-2");
    expect(planCost([{ model, share: 1 }], baseLine, off)).toBeCloseTo(
      2800,
      6,
    );
  });
});

describe("caching", () => {
  it("blends cache reads and writes over the repeated prefix", () => {
    const model = getModel("anthropic-sonnet-5-6");
    const line = { ...baseLine, prefixShare: 0.5 };
    const cost = planCost([{ model, share: 1 }], line, {
      caching: true,
      batch: false,
    });
    expect(cost).toBeCloseTo(617, 6);
  });

  it("never increases cost when the prefix is too small to pay back", () => {
    const model = getModel("anthropic-haiku-5-5");
    const line = { ...baseLine, prefixShare: 0.01 };
    const plain = planCost([{ model, share: 1 }], line, off);
    const cached = planCost([{ model, share: 1 }], line, {
      caching: true,
      batch: false,
    });
    expect(cached).toBeLessThanOrEqual(plain);
  });
});

describe("batch", () => {
  it("discounts only the share of traffic that can wait", () => {
    const model = getModel("anthropic-sonnet-5-6");
    const line = { ...baseLine, batchShare: 0.5 };
    const cost = planCost([{ model, share: 1 }], line, {
      caching: false,
      batch: true,
    });
    expect(cost).toBeCloseTo(525, 6);
  });

  it("ignores batch pricing for providers without a batch API", () => {
    const model = getModel("deepseek-flash");
    const line = { ...baseLine, batchShare: 0.8 };
    const withBatch = planCost([{ model, share: 1 }], line, {
      caching: false,
      batch: true,
    });
    expect(withBatch).toBeCloseTo(planCost([{ model, share: 1 }], line, off), 6);
  });
});

describe("lever ordering", () => {
  const line: WorkloadLine = {
    ...baseLine,
    prefixShare: 0.8,
    batchShare: 0.3,
  };

  it("does not double count caching on a replaced model", () => {
    const result = analyzeLine(line);
    const current = getModel(line.modelId);
    const naiveCaching =
      planCost([{ model: current, share: 1 }], line, off) -
      planCost([{ model: current, share: 1 }], line, {
        caching: true,
        batch: false,
      });
    const cachingStep = result.steps.find((s) => s.lever === "caching");

    expect(result.steps[0].lever).toBe("downgrade");
    expect(cachingStep).toBeDefined();
    expect(cachingStep!.saving).toBeLessThan(naiveCaching);
  });

  it("makes step savings add up exactly to total savings", () => {
    const result = analyzeLine(line);
    const sum = result.steps.reduce((s, step) => s + step.saving, 0);
    expect(sum).toBeCloseTo(result.currentCost - result.optimisedCost, 6);
  });

  it("applies the committed discount last, to what remains", () => {
    const result = analyzeLine(line);
    const batch = result.steps.find((s) => s.lever === "batch")!;
    expect(result.optimisedCost).toBeCloseTo(
      batch.costAfter * (1 - COMMIT_DISCOUNT),
      6,
    );
  });
});

describe("quality requirements", () => {
  it("keeps frontier workloads on frontier-tier models and skips routing", () => {
    const result = analyzeLine({ ...baseLine, quality: "frontier" });
    expect(result.steps.some((s) => s.lever === "routing")).toBe(false);
    for (const part of result.plan) {
      expect(getModel(part.modelId).tiers.chat).toBe(1);
    }
  });

  it("only offers models that meet the requested tier", () => {
    const options = rankOptions({ ...baseLine, quality: "good_enough" });
    expect(options).toHaveLength(3);
    for (const option of options) expect(option.tier).toBeLessThanOrEqual(2);
  });
});

describe("honest reporting", () => {
  it("reports no model savings for an already-cheapest setup", () => {
    const line: WorkloadLine = {
      ...baseLine,
      modelId: "groq-llama-3-1-8b",
      requestsPerMonth: 10_000,
      task: "extraction",
      quality: "cheapest",
    };
    const result = analyzeWorkload([line]);
    expect(result.byLever.downgrade).toBe(0);
    expect(result.byLever.routing).toBe(0);
    expect(result.byLever.caching).toBe(0);
    expect(result.byLever.batch).toBe(0);
    expect(result.band).toBe("low");
  });

  it("sums multiple lines into workload totals", () => {
    const second: WorkloadLine = { ...baseLine, id: "line-2", task: "code" };
    const total = analyzeWorkload([baseLine, second]);
    const parts = [analyzeLine(baseLine), analyzeLine(second)];
    expect(total.currentMonthly).toBeCloseTo(
      parts[0].currentCost + parts[1].currentCost,
      6,
    );
    expect(total.annualSavings).toBeCloseTo(total.monthlySavings * 12, 6);
  });
});