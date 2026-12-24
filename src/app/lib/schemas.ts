import { z } from "zod";
import { MODELS } from "@/app/engine/catalog";

export const MAX_DESCRIPTION_CHARS = 1500;

export const TASKS = [
  "chat",
  "extraction",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "prefixShare",
  "batchShare",
] as const;

const knownModelIds = new Set(MODELS.map((model) => model.id));

export const taskSchema = z.enum(TASKS);
export const qualitySchema = z.enum(QUALITIES);
export const intakeFieldSchema = z.enum(INTAKE_FIELDS);
export type IntakeField = z.infer<typeof intakeFieldSchema>;

const share = z
  .number()
  .min(0, "Use a value between 0% and 100%")
  .max(1, "Use a value between 0% and 100%");

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  modelId: z
    .string()
    .refine((id) => knownModelIds.has(id), "Choose a model from the list"),
  requestsPerMonth: z
    .number()
    .int("Use a whole number")
    .min(1, "Must be at least 1")
    .max(5_000_000_000, "That looks too large"),
  inputTokens: z
    .number()
    .int("Use a whole number")
    .min(1, "Must be at least 1")
    .max(2_000_000, "That exceeds any model's context window"),
  outputTokens: z
    .number()
    .int("Use a whole number")
    .min(1, "Must be at least 1")
    .max(500_000, "That looks too large"),
  task: taskSchema,
  quality: qualitySchema,
  prefixShare: share,
  batchShare: share,
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(8);