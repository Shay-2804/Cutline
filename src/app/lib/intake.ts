import { z } from "zod";
import { MODELS } from "@/app/engine/catalog";
import {
  INTAKE_FIELDS,
  intakeFieldSchema,
  qualitySchema,
  taskSchema,
} from "./schemas";

const nullableShare = z.number().min(0).max(1).nullable();

export const draftLineSchema = z.object({
  label: z.string().trim().min(1).max(80),
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().int().min(1).max(5_000_000_000).nullable(),
  inputTokens: z.number().int().min(1).max(2_000_000).nullable(),
  outputTokens: z.number().int().min(1).max(500_000).nullable(),
  task: taskSchema.nullable(),
  quality: qualitySchema.nullable(),
  prefixShare: nullableShare,
  batchShare: nullableShare,
  inferred: z.array(intakeFieldSchema).max(INTAKE_FIELDS.length),
});

export const intakeResponseSchema = z.object({
  lines: z.array(draftLineSchema).min(1).max(6),
});

export type DraftFromModel = z.infer<typeof draftLineSchema>;

export type IntakeParse =
  | { ok: true; lines: DraftFromModel[] }
  | { ok: false; reason: "not_json" | "schema"; detail: string };

const knownModelIds = new Set(MODELS.map((model) => model.id));

function stripFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1] : trimmed;
}

function tidy(line: DraftFromModel): DraftFromModel {
  const modelId =
    line.modelId !== null && knownModelIds.has(line.modelId)
      ? line.modelId
      : null;
  const next = { ...line, modelId };
  const inferred = [...new Set(next.inferred)].filter(
    (field) => next[field] !== null,
  );
  return { ...next, inferred };
}

export function parseIntake(raw: string): IntakeParse {
  let json: unknown;
  try {
    json = JSON.parse(stripFences(raw));
  } catch {
    return { ok: false, reason: "not_json", detail: "Response was not JSON" };
  }

  const parsed = intakeResponseSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      reason: "schema",
      detail: `${issue.path.join(".")}: ${issue.message}`,
    };
  }

  return { ok: true, lines: parsed.data.lines.map(tidy) };
}