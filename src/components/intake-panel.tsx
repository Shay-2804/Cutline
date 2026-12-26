"use client";

import { useState } from "react";
import { z } from "zod";
import { draftLineSchema, type DraftFromModel } from "@/app/lib/intake";
import { MAX_DESCRIPTION_CHARS } from "@/app/lib/schemas";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const GENERIC =
  "AI intake is unavailable right now. The manual form below works the same way.";

const apiSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("ok"), lines: z.array(draftLineSchema).min(1) }),
  z.object({ status: z.literal("fallback"), message: z.string() }),
  z.object({ status: z.literal("error"), message: z.string() }),
]);

type Phase =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; count: number }
  | { kind: "fallback"; message: string }
  | { kind: "error"; message: string };

interface IntakePanelProps {
  text: string;
  onTextChange: (text: string) => void;
  onExtracted: (lines: DraftFromModel[]) => void;
}

export function IntakePanel({ text, onTextChange, onExtracted }: IntakePanelProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const loading = phase.kind === "loading";
  const tooShort = text.trim().length < 10;

  async function submit() {
    setPhase({ kind: "loading" });
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description: text }),
        signal: AbortSignal.timeout(20_000),
      });
      const parsed = apiSchema.safeParse(await response.json());
      if (!parsed.success) {
        setPhase({ kind: "fallback", message: GENERIC });
        return;
      }
      if (parsed.data.status === "ok") {
        onExtracted(parsed.data.lines);
        setPhase({ kind: "done", count: parsed.data.lines.length });
        return;
      }
      setPhase({ kind: parsed.data.status, message: parsed.data.message });
    } catch {
      setPhase({ kind: "fallback", message: GENERIC });
    }
  }

  return (
    <section
      aria-labelledby="intake-heading"
      className="rounded-2xl border border-sand bg-white/60 p-6 sm:p-8"
    >
      <h2 id="intake-heading" className="font-display text-2xl">
        Describe it in your own words
      </h2>
      <p className="mt-2 text-sm text-muted">
        Mention the models you use, rough volumes, and what the work is. We fill
        the form for you and mark every guess so you can check it.
      </p>

      <label htmlFor="intake-text" className="sr-only">
        Workload description
      </label>
      <textarea
        id="intake-text"
        rows={4}
        maxLength={MAX_DESCRIPTION_CHARS}
        value={text}
        placeholder={EXAMPLE}
        onChange={(event) => onTextChange(event.target.value)}
        className="mt-5 w-full resize-y rounded-lg border border-sand bg-white/80 p-3 text-base text-ink placeholder:text-muted focus:border-moss focus:ring-2 focus:ring-moss/30 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={loading || tooShort}
            className="rounded-full bg-moss px-5 py-2.5 text-sm font-medium text-paper hover:bg-moss/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Reading..." : "Fill the form for me"}
          </button>
          <button
            type="button"
            onClick={() => onTextChange(EXAMPLE)}
            className="text-sm text-muted underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
          >
            Use an example
          </button>
        </div>
        <span className="text-xs text-muted tabular-nums">
          {text.length} / {MAX_DESCRIPTION_CHARS}
        </span>
      </div>

      <div aria-live="polite" className="mt-4 min-h-6 text-sm">
        {phase.kind === "done" ? (
          <p className="rounded-lg bg-moss-soft px-4 py-3 text-moss">
            Filled {phase.count} {phase.count === 1 ? "workload" : "workloads"}.
            Values marked Estimated are guesses, so please check each one.
          </p>
        ) : null}
        {phase.kind === "fallback" || phase.kind === "error" ? (
          <p className="rounded-lg bg-sand/60 px-4 py-3 text-ink">
            {phase.message}
          </p>
        ) : null}
      </div>
    </section>
  );
}