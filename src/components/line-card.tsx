"use client";

import type { FieldErrors, LineDraft } from "@/app/lib/draft";
import { MODEL_GROUPS, QUALITY_LABELS, TASK_OPTIONS } from "@/app/lib/labels";
import { QUALITIES, type IntakeField } from "@/app/lib/schemas";
import type { QualityNeed, TaskType } from "@/app/engine/types";
import {
  EstimatedBadge,
  NumberField,
  PercentField,
  SelectField,
  TextField,
} from "./ui";

interface LineCardProps {
  index: number;
  draft: LineDraft;
  errors: FieldErrors;
  showErrors: boolean;
  canRemove: boolean;
  onChange: (patch: Partial<LineDraft>) => void;
  onRemove: () => void;
}

export function LineCard({
  index,
  draft,
  errors,
  showErrors,
  canRemove,
  onChange,
  onRemove,
}: LineCardProps) {
  const inferred = (field: IntakeField) => draft.inferred.includes(field);
  const problem = (field: keyof FieldErrors) =>
    showErrors ? errors[field] : undefined;

  return (
    <article
      aria-label={`Workload ${index + 1}`}
      className="rounded-2xl border border-sand bg-white/60 p-6 sm:p-8"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl">Workload {index + 1}</h3>
        {canRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-sand/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
          >
            Remove
          </button>
        ) : null}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField
            label="Name (optional)"
            value={draft.label}
            placeholder="Support chatbot"
            onChange={(label) => onChange({ label })}
          />
        </div>

        <SelectField
          label="Current model"
          value={draft.modelId}
          groups={MODEL_GROUPS}
          inferred={inferred("modelId")}
          error={problem("modelId")}
          onChange={(modelId) => onChange({ modelId })}
        />
        <SelectField
          label="What it does"
          value={draft.task}
          options={TASK_OPTIONS}
          inferred={inferred("task")}
          error={problem("task")}
          onChange={(task) => onChange({ task: task as TaskType | null })}
        />

        <NumberField
          label="Requests per month"
          value={draft.requestsPerMonth}
          placeholder="40000"
          inferred={inferred("requestsPerMonth")}
          error={problem("requestsPerMonth")}
          onChange={(requestsPerMonth) => onChange({ requestsPerMonth })}
        />
        <NumberField
          label="Average input tokens"
          value={draft.inputTokens}
          placeholder="1500"
          hint="Per request, including the system prompt"
          inferred={inferred("inputTokens")}
          error={problem("inputTokens")}
          onChange={(inputTokens) => onChange({ inputTokens })}
        />
        <NumberField
          label="Average output tokens"
          value={draft.outputTokens}
          placeholder="300"
          hint="Per request"
          inferred={inferred("outputTokens")}
          error={problem("outputTokens")}
          onChange={(outputTokens) => onChange({ outputTokens })}
        />

        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 flex w-full items-center justify-between gap-3 text-sm font-medium text-ink">
            <span>Quality requirement</span>
            {inferred("quality") ? <EstimatedBadge /> : null}
          </legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {QUALITIES.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name={`quality-${draft.id}`}
                  value={value}
                  checked={draft.quality === value}
                  onChange={() => onChange({ quality: value as QualityNeed })}
                  className="peer sr-only"
                />
                <span className="flex h-11 items-center justify-center rounded-lg border border-sand bg-white/80 px-3 text-sm text-ink peer-checked:border-moss peer-checked:bg-moss-soft peer-focus-visible:ring-2 peer-focus-visible:ring-moss/40">
                  {QUALITY_LABELS[value]}
                </span>
              </label>
            ))}
          </div>
          {problem("quality") ? (
            <p className="mt-1.5 text-xs text-clay">{problem("quality")}</p>
          ) : null}
        </fieldset>

        <PercentField
          label="Repeated prefix"
          value={draft.prefixShare}
          hint="Share of input that is the same system prompt or shared context"
          inferred={inferred("prefixShare")}
          error={problem("prefixShare")}
          onChange={(prefixShare) => onChange({ prefixShare })}
        />
        <PercentField
          label="Can wait 24 hours"
          value={draft.batchShare}
          hint="Share of requests that do not need an instant answer"
          inferred={inferred("batchShare")}
          error={problem("batchShare")}
          onChange={(batchShare) => onChange({ batchShare })}
        />
      </div>
    </article>
  );
}