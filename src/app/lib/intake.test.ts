import { describe, expect, it } from "vitest";
import { parseIntake } from "./intake";

const valid = {
  lines: [
    {
      label: "Support bot",
      modelId: "openai-gpt-6-3-astra",
      requestsPerMonth: 40000,
      inputTokens: 2500,
      outputTokens: 300,
      task: "chat",
      quality: "good_enough",
      prefixShare: 0.6,
      batchShare: 0,
      inferred: ["modelId", "inputTokens", "outputTokens", "quality"],
    },
  ],
};

function withLine(patch: Record<string, unknown>) {
  return JSON.stringify({ lines: [{ ...valid.lines[0], ...patch }] });
}

describe("parseIntake", () => {
  it("accepts a well-formed payload", () => {
    const result = parseIntake(JSON.stringify(valid));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.lines[0].requestsPerMonth).toBe(40000);
  });

  it("accepts JSON wrapped in markdown fences", () => {
    const result = parseIntake("```json\n" + JSON.stringify(valid) + "\n```");
    expect(result.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    const result = parseIntake("Sure! Here is your workload.");
    expect(result).toMatchObject({ ok: false, reason: "not_json" });
  });

  it("rejects a share outside 0 to 1", () => {
    const result = parseIntake(withLine({ prefixShare: 60 }));
    expect(result).toMatchObject({ ok: false, reason: "schema" });
  });

  it("does not coerce numbers written as strings", () => {
    const result = parseIntake(withLine({ requestsPerMonth: "40k" }));
    expect(result).toMatchObject({ ok: false, reason: "schema" });
  });

  it("rejects an empty list of lines", () => {
    const result = parseIntake(JSON.stringify({ lines: [] }));
    expect(result).toMatchObject({ ok: false, reason: "schema" });
  });

  it("rejects more than six lines", () => {
    const lines = Array.from({ length: 7 }, () => valid.lines[0]);
    const result = parseIntake(JSON.stringify({ lines }));
    expect(result).toMatchObject({ ok: false, reason: "schema" });
  });

  it("replaces an unknown model id with null and drops its inferred flag", () => {
    const result = parseIntake(withLine({ modelId: "gpt-4-turbo" }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines[0].modelId).toBeNull();
      expect(result.lines[0].inferred).not.toContain("modelId");
    }
  });

  it("drops inferred flags for null values and removes duplicates", () => {
    const result = parseIntake(
      withLine({
        outputTokens: null,
        inferred: ["outputTokens", "quality", "quality"],
      }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.lines[0].inferred).toEqual(["quality"]);
  });
});