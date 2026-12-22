import { describe, expect, it } from "vitest";
import { formatUsd } from "./format";

describe("formatUsd", () => {
  it("keeps cents for small amounts", () => {
    expect(formatUsd(12.5)).toBe("$12.50");
  });

  it("drops cents for four-figure amounts and above", () => {
    expect(formatUsd(1234.56)).toBe("$1,235");
  });

  it("handles negative values", () => {
    expect(formatUsd(-48)).toBe("-$48.00");
  });
});