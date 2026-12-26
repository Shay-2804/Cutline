import { describe, expect, it } from "vitest";
import { REPORT_ID_PATTERN, newReportId } from "./report-id";

describe("newReportId", () => {
  it("is twelve url-safe characters", () => {
    expect(newReportId()).toMatch(REPORT_ID_PATTERN);
  });

  it("does not repeat across many ids", () => {
    const ids = new Set(Array.from({ length: 2000 }, () => newReportId()));
    expect(ids.size).toBe(2000);
  });

  it("rejects ids with other shapes", () => {
    expect(REPORT_ID_PATTERN.test("short")).toBe(false);
    expect(REPORT_ID_PATTERN.test("../../etc/pass")).toBe(false);
  });
});