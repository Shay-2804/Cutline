import { describe, expect, it } from "vitest";
import { checkDraft, draftsFromIntake, emptyDraft, validateDrafts } from "./draft";

function complete() {
  return {
    ...emptyDraft("line-a"),
    modelId: "anthropic-sonnet-5-6",
    requestsPerMonth: 50000,
    inputTokens: 1200,
    outputTokens: 300,
    task: "chat" as const,
  };
}

describe("checkDraft", () => {
  it("turns a complete draft into a workload line", () => {
    const result = checkDraft(complete());
    expect(result.line).not.toBeNull();
    expect(result.errors).toEqual({});
  });

  it("marks missing values as required", () => {
    const result = checkDraft({ ...complete(), requestsPerMonth: null });
    expect(result.line).toBeNull();
    expect(result.errors.requestsPerMonth).toBe("Required");
  });

  it("explains out-of-range values", () => {
    const result = checkDraft({ ...complete(), batchShare: 1.5 });
    expect(result.errors.batchShare).toMatch(/0% and 100%/);
  });

  it("rejects fractional token counts", () => {
    const result = checkDraft({ ...complete(), inputTokens: 12.5 });
    expect(result.errors.inputTokens).toBe("Use a whole number");
  });
});

describe("validateDrafts", () => {
  it("is ready only when every line is valid", () => {
    const ok = validateDrafts([complete()]);
    const bad = validateDrafts([complete(), emptyDraft("line-b")]);
    expect(ok.ready).toBe(true);
    expect(ok.lines).toHaveLength(1);
    expect(bad.ready).toBe(false);
    expect(bad.lines).toHaveLength(0);
  });
});

describe("draftsFromIntake", () => {
  it("keeps inferred flags and gives each line its own id", () => {
    const base = {
      label: "Job",
      modelId: null,
      requestsPerMonth: 1000,
      inputTokens: null,
      outputTokens: null,
      task: null,
      quality: null,
      prefixShare: null,
      batchShare: null,
      inferred: ["requestsPerMonth" as const],
    };
    const drafts = draftsFromIntake([base, base]);
    expect(drafts[0].inferred).toEqual(["requestsPerMonth"]);
    expect(drafts[0].id).not.toBe(drafts[1].id);
  });
});