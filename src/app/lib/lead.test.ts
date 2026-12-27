import { describe, expect, it } from "vitest";
import { leadSchema } from "./lead";

const valid = {
  reportId: "Ab3_xY9-kLm2",
  email: "  Dev@Example.COM ",
  intent: "report",
};

describe("leadSchema", () => {
  it("trims and lowercases the email", () => {
    const result = leadSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("dev@example.com");
  });

  it("rejects a malformed email", () => {
    expect(leadSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects a report id that is not in the expected shape", () => {
    expect(leadSchema.safeParse({ ...valid, reportId: "../../admin" }).success).toBe(false);
  });

  it("rejects an unknown spend band or intent", () => {
    expect(leadSchema.safeParse({ ...valid, spendBand: "a_lot" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, intent: "newsletter" }).success).toBe(false);
  });

  it("keeps the honeypot value so the route can discard bot submissions", () => {
    const result = leadSchema.safeParse({ ...valid, website: "http://spam.example" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.website).toBeTruthy();
  });
});