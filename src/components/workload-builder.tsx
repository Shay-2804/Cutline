"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  draftsFromIntake,
  emptyDraft,
  validateDrafts,
  type LineDraft,
} from "@/app/lib/draft";
import { useBuilderState } from "@/app/lib/store";
import { IntakePanel } from "./intake-panel";
import { LineCard } from "./line-card";

const MAX_LINES = 8;
const GENERIC = "We could not build your report just now. Please try again.";

function BuilderSkeleton() {
  return (
    <div
      aria-busy="true"
      className="mx-auto h-96 max-w-3xl animate-pulse rounded-2xl bg-sand/50"
    />
  );
}

export function WorkloadBuilder() {
  const router = useRouter();
  const { state, update, reset, hydrated } = useBuilderState();
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const validation = useMemo(() => validateDrafts(state.lines), [state.lines]);

  if (!hydrated) return <BuilderSkeleton />;

  function patchLine(id: string, patch: Partial<LineDraft>) {
    const touched = Object.keys(patch);
    update((current) => ({
      ...current,
      lines: current.lines.map((line) =>
        line.id === id
          ? {
              ...line,
              ...patch,
              inferred: line.inferred.filter((field) => !touched.includes(field)),
            }
          : line,
      ),
    }));
  }

  function addLine() {
    update((current) =>
      current.lines.length >= MAX_LINES
        ? current
        : { ...current, lines: [...current.lines, emptyDraft()] },
    );
  }

  function removeLine(id: string) {
    update((current) => ({
      ...current,
      lines:
        current.lines.length > 1
          ? current.lines.filter((line) => line.id !== id)
          : current.lines,
    }));
  }

  async function onCalculate() {
    setNotice(null);
    if (!validation.ready) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setBusy(true);

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: validation.lines }),
        signal: AbortSignal.timeout(15_000),
      });
      const body: unknown = await response.json();
      const parsed = body as { id?: unknown; message?: unknown };

      if (response.ok && typeof parsed.id === "string") {
        router.push(`/r/${parsed.id}`);
        return;
      }
      setNotice(typeof parsed.message === "string" ? parsed.message : GENERIC);
    } catch {
      setNotice(GENERIC);
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 pb-24">
      <IntakePanel
        text={state.intakeText}
        onTextChange={(intakeText) =>
          update((current) => ({ ...current, intakeText }))
        }
        onExtracted={(lines) =>
          update((current) => ({ ...current, lines: draftsFromIntake(lines) }))
        }
      />

      {state.lines.map((line, index) => (
        <LineCard
          key={line.id}
          index={index}
          draft={line}
          errors={validation.checks[index].errors}
          showErrors={showErrors}
          canRemove={state.lines.length > 1}
          onChange={(patch) => patchLine(line.id, patch)}
          onRemove={() => removeLine(line.id)}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={addLine}
          disabled={state.lines.length >= MAX_LINES}
          className="rounded-full border border-sand px-5 py-2.5 text-sm text-ink hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:opacity-50"
        >
          Add another workload
        </button>
        <button
          type="button"
          onClick={reset}
          className="text-sm text-muted underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        >
          Start over
        </button>
      </div>

      <div className="rounded-2xl border border-sand bg-paper p-6 sm:p-8">
        <button
          type="button"
          onClick={onCalculate}
          disabled={busy}
          className="rounded-full bg-moss px-7 py-3 text-sm font-medium text-paper hover:bg-moss/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Building your report..." : "Calculate my savings"}
        </button>
        <p className="mt-3 text-xs text-muted">
          Your report gets its own link. Anyone who has the link can see the
          models, volumes and savings. No email is needed.
        </p>
        <div aria-live="polite" className="mt-3 text-sm">
          {showErrors && !validation.ready ? (
            <p className="text-clay">
              A few fields still need attention. They are marked above.
            </p>
          ) : null}
          {notice ? <p className="text-clay">{notice}</p> : null}
        </div>
      </div>
    </div>
  );
}