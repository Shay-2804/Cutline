import type { LeverKey } from "@/app/engine/types";

export const LEVER_NAMES: Record<LeverKey, string> = {
  downgrade: "Cheaper model",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
  commitment: "Committed capacity",
};

const ORDER: LeverKey[] = [
  "downgrade",
  "routing",
  "caching",
  "batch",
  "commitment",
];

export interface WaterfallRow {
  key: string;
  label: string;
  value: number;
  kind: "total" | "saving";
  start: number;
  end: number;
}

export function waterfallRows(
  current: number,
  byLever: Record<LeverKey, number>,
): WaterfallRow[] {
  const rows: WaterfallRow[] = [
    { key: "today", label: "Today", value: current, kind: "total", start: 0, end: current },
  ];
  let running = current;

  for (const lever of ORDER) {
    const saving = byLever[lever];
    if (saving < 0.005) continue;
    rows.push({
      key: lever,
      label: LEVER_NAMES[lever],
      value: saving,
      kind: "saving",
      start: running - saving,
      end: running,
    });
    running -= saving;
  }

  rows.push({ key: "after", label: "After", value: running, kind: "total", start: 0, end: running });
  return rows;
}