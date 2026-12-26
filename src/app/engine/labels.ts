import type { QualityNeed, TaskType, Tier } from "./types";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat assistant",
  extraction: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG or Q&A",
  agentic: "Agentic, multi-step",
};

export const QUALITY_LABELS: Record<QualityNeed, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const TIER_LABELS: Record<Tier, string> = {
  1: "Frontier",
  2: "Strong mid-tier",
  3: "Fast and light",
};