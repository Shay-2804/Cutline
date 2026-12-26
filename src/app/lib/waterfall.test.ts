import { describe, expect, it } from "vitest";
import { waterfallRows } from "./waterfall";

const levers = { downgrade: 600, routing: 0, caching: 100, batch: 50, commitment: 45 };

describe("waterfallRows", () => {
  it("starts at today, skips empty levers and ends at the optimised spend", () => {
    const rows = waterfallRows(1000, levers);
    expect(rows.map((row) => row.key)).toEqual([
      "today",
      "downgrade",
      "caching",
      "batch",
      "commitment",
      "after",
    ]);
    expect(rows[rows.length - 1].value).toBeCloseTo(205, 6);
  });

  it("chains each saving bar onto the previous one", () => {
    const rows = waterfallRows(1000, levers);
    expect(rows[1].end).toBe(1000);
    expect(rows[1].start).toBe(400);
    expect(rows[2].end).toBe(400);
  });
});