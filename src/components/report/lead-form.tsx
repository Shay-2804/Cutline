"use client";

import { useId, useState } from "react";
import { ROLE_OPTIONS, SPEND_OPTIONS, type Intent } from "@/app/lib/lead-options";
import { SelectField, TextField } from "../ui";

interface LeadFormProps {
  reportId: string;
  band: "high" | "medium" | "low";
}

type Phase =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; emailed: boolean }
  | { kind: "error"; message: string };

const BUTTONS: Record<Intent, string> = {
  report: "Email me this report",
  call: "Email me the report and request a call",
  price_alert: "Tell me when prices drop",
};

const GENERIC = "We could not save that right now. Please try again.";

function intentFor(band: LeadFormProps["band"]): Intent {
  if (band === "high") return "call";
  if (band === "low") return "price_alert";
  return "report";
}

export function LeadForm({ reportId, band }: LeadFormProps) {
  const intent = intentFor(band);
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [spend, setSpend] = useState<string | null>(null);
  const [trap, setTrap] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFieldError("Enter a valid email address");
      return;
    }
    setFieldError(null);
    setPhase({ kind: "sending" });

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId,
          email,
          company: company || undefined,
          role: role ?? undefined,
          spendBand: spend ?? undefined,
          intent,
          website: trap || undefined,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const body = (await response.json()) as {
        status?: string;
        message?: string;
        emailed?: boolean;
      };

      if (response.ok && body.status === "ok") {
        setPhase({ kind: "done", emailed: body.emailed === true });
        return;
      }
      setPhase({ kind: "error", message: body.message ?? GENERIC });
    } catch {
      setPhase({ kind: "error", message: GENERIC });
    }
  }

  if (phase.kind === "done") {
    return (
      <div
        aria-live="polite"
        className="mt-6 rounded-lg bg-moss-soft px-4 py-3 text-moss"
      >
        {phase.emailed
          ? "Done. Check your inbox for the report link."
          : "Saved. We could not send the email just now, but your report stays at this page's address."}
      </div>
    );
  }

  const sending = phase.kind === "sending";

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor={emailId} className="text-sm font-medium text-ink">
          Work email
        </label>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          maxLength={254}
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? `${emailId}-error` : undefined}
          onChange={(event) => setEmail(event.target.value)}
          className={`h-11 w-full rounded-lg border bg-white/80 px-3 text-base text-ink focus:ring-2 focus:ring-moss/30 focus:outline-none ${fieldError ? "border-clay" : "border-sand focus:border-moss"}`}
        />
        {fieldError ? (
          <p id={`${emailId}-error`} className="text-xs text-clay">
            {fieldError}
          </p>
        ) : null}
      </div>

      <TextField label="Company (optional)" value={company} onChange={setCompany} />
      <SelectField
        label="Your role (optional)"
        value={role}
        options={ROLE_OPTIONS}
        onChange={setRole}
      />
      <div className="sm:col-span-2">
        <SelectField
          label="Monthly LLM spend (optional)"
          value={spend}
          options={SPEND_OPTIONS}
          onChange={setSpend}
        />
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(event) => setTrap(event.target.value)}
          />
        </label>
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={sending}
          className="rounded-full bg-moss px-7 py-3 text-sm font-medium text-paper hover:bg-moss/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:cursor-wait disabled:opacity-60"
        >
          {sending ? "Saving..." : BUTTONS[intent]}
        </button>
        <p className="mt-3 text-xs text-muted">
          We store your email only to send this report. It is never shown on the
          public report page.
        </p>
        <div aria-live="polite" className="mt-3 text-sm">
          {phase.kind === "error" ? <p className="text-clay">{phase.message}</p> : null}
        </div>
      </div>
    </form>
  );
}