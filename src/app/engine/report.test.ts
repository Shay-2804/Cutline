import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "./analyze";
import { getModel } from "./catalog";
import { buildReport, headlineChange } from "./report";
import type { WorkloadLine } from "./types";

const chat: WorkloadLine = {
  id: "a",
  modelId: "anthropic-fable-5-2",
  requestsPerMonth: 100_000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0.6,
  batchShare: 0.2,
};

const tagging: WorkloadLine = {
  id: "b",
  modelId: "openai-gpt-6-3-astra",
  requestsPerMonth: 200_000,
  inputTokens: 600,
  outputTokens: 40,
  task: "extraction",
  quality: "cheapest",
  prefixShare: 0.7,
  batchShare: 0.9,
};

describe("buildReport", () => {
  it("matches the totals from the engine", () => {
    const report = buildReport([chat, tagging]);
    const result = analyzeWorkload([chat, tagging]);
    expect(report.monthlySavings).toBeCloseTo(result.monthlySavings, 6);
    expect(report.annualSavings).toBeCloseTo(result.annualSavings, 6);
    expect(report.lines).toHaveLength(2);
  });

  it("lists at most three options per line, cheapest first", () => {
    const report = buildReport([chat, tagging]);
    for (const line of report.lines) {
      expect(line.options.length).toBeGreaterThan(0);
      expect(line.options.length).toBeLessThanOrEqual(3);
      const costs = line.options.map((option) => option.monthlyCost);
      expect(costs).toEqual([...costs].sort((a, b) => a - b));
      for (const option of line.options) expect(option.tradeoff.length).toBeGreaterThan(0);
    }
  });

  it("names the recommended model when it changes the model", () => {
    const line = buildReport([chat]).lines[0];
    expect(line.steps[0].lever).toBe("downgrade");
    expect(line.reason).toContain(getModel(line.plan[0].modelId).name);
  });

  it("says plainly when the line is already on the cheapest model", () => {
    const lean: WorkloadLine = {
      ...chat,
      modelId: "groq-llama-3-1-8b",
      task: "extraction",
      quality: "cheapest",
      prefixShare: 0,
      batchShare: 0,
    };
    const line = buildReport([lean]).lines[0];
    expect(line.reason).toMatch(/already on the cheapest/i);
  });

  it("carries no contact details or free text into the public data", () => {
    const text = JSON.stringify(buildReport([chat, tagging]));
    expect(text).not.toMatch(/email|company/i);
  });

  it("flags reports that rely on an unverified price", () => {
    const google: WorkloadLine = { ...chat, modelId: "google-gemini-4-carbon" };
    expect(buildReport([google]).unverifiedPrices).toBe(true);
  });

  it("classifies large savings into the high band", () => {
    const large: WorkloadLine = { ...chat, requestsPerMonth: 5_000_000 };
    expect(buildReport([large]).band).toBe("high");
  });
});

describe("headlineChange", () => {
  it("describes the biggest model swap", () => {
    const text = headlineChange(buildReport([chat]));
    expect(text).toContain("→");
    expect(text).toContain(getModel(chat.modelId).name);
  });

  it("returns null when no model change is recommended", () => {
    const lean: WorkloadLine = {
      ...chat,
      modelId: "groq-llama-3-1-8b",
      task: "extraction",
      quality: "cheapest",
    };
    expect(headlineChange(buildReport([lean]))).toBeNull();
  });
});