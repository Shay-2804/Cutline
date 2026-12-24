import type { QualityNeed, TaskType, WorkloadLine } from "@/app/engine/types";
import type { DraftFromModel } from "./intake";
import { workloadLineSchema, type IntakeField } from "./schemas";

export interface LineDraft {
  id: string;
  label: string;
  modelId: string | null;
  requestsPerMonth: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  task: TaskType | null;
  quality: QualityNeed | null;
  prefixShare: number | null;
  batchShare: number | null;
  inferred: IntakeField[];
}

export type FieldErrors = Partial<Record<keyof WorkloadLine, string>>;

let counter = 0;

export function makeId(): string {
  counter += 1;
  return `line-${Date.now().toString(36)}-${counter}`;
}

export function emptyDraft(id: string = makeId()): LineDraft {
  return {
    id,
    label: "",
    modelId: null,
    requestsPerMonth: null,
    inputTokens: null,
    outputTokens: null,
    task: null,
    quality: "good_enough",
    prefixShare: 0,
    batchShare: 0,
    inferred: [],
  };
}

export function draftsFromIntake(lines: DraftFromModel[]): LineDraft[] {
  return lines.map((line) => ({ id: makeId(), ...line }));
}

export function checkDraft(draft: LineDraft): {
  line: WorkloadLine | null;
  errors: FieldErrors;
} {
  const result = workloadLineSchema.safeParse({
    id: draft.id,
    modelId: draft.modelId,
    requestsPerMonth: draft.requestsPerMonth,
    inputTokens: draft.inputTokens,
    outputTokens: draft.outputTokens,
    task: draft.task,
    quality: draft.quality,
    prefixShare: draft.prefixShare,
    batchShare: draft.batchShare,
  });

  if (result.success) return { line: result.data, errors: {} };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string" || !(key in draft)) continue;
    const field = key as keyof WorkloadLine;
    if (errors[field]) continue;
    errors[field] =
      draft[field as keyof LineDraft] === null ? "Required" : issue.message;
  }
  return { line: null, errors };
}

export function validateDrafts(drafts: LineDraft[]) {
  const checks = drafts.map(checkDraft);
  const ready = checks.every((check) => check.line !== null);
  return {
    ready,
    checks,
    lines: ready ? checks.map((check) => check.line as WorkloadLine) : [],
  };
}