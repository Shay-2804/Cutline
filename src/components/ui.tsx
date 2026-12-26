"use client";

import { useId, type ReactNode } from "react";

interface Option {
  value: string;
  label: string;
}

interface Group {
  label: string;
  options: Option[];
}

interface ShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  inferred?: boolean;
  children: ReactNode;
}

const control =
  "h-11 w-full rounded-lg border bg-white/80 px-3 text-base text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-moss/30";

function tone(error?: string, inferred?: boolean) {
  if (error) return "border-clay";
  if (inferred) return "border-moss/50 bg-moss-soft/50";
  return "border-sand focus:border-moss";
}

function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function EstimatedBadge() {
  return (
    <span className="rounded-full bg-moss-soft px-2 py-0.5 text-xs font-medium text-moss">
      Estimated
    </span>
  );
}

function Shell({ id, label, hint, error, inferred, children }: ShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {inferred ? <EstimatedBadge /> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-clay">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function TextField({ label, value, onChange, placeholder }: TextFieldProps) {
  const id = useId();
  return (
    <Shell id={id} label={label}>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={80}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${control} border-sand focus:border-moss`}
      />
    </Shell>
  );
}

interface NumberFieldProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
  error?: string;
  inferred?: boolean;
  placeholder?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  hint,
  error,
  inferred,
  placeholder,
}: NumberFieldProps) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} inferred={inferred}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        value={value ?? ""}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? null : Number(raw));
        }}
        className={`${control} ${tone(error, inferred)}`}
      />
    </Shell>
  );
}

interface SelectFieldProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  options?: Option[];
  groups?: Group[];
  hint?: string;
  error?: string;
  inferred?: boolean;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  groups,
  hint,
  error,
  inferred,
}: SelectFieldProps) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} inferred={inferred}>
      <select
        id={id}
        value={value ?? ""}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        onChange={(event) => onChange(event.target.value || null)}
        className={`${control} ${tone(error, inferred)}`}
      >
        <option value="">Select</option>
        {options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {groups?.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </Shell>
  );
}

interface PercentFieldProps {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  hint?: string;
  error?: string;
  inferred?: boolean;
}

export function PercentField({
  label,
  value,
  onChange,
  hint,
  error,
  inferred,
}: PercentFieldProps) {
  const id = useId();
  const percent = value === null ? 0 : Math.round(value * 100);
  return (
    <Shell id={id} label={label} hint={hint} error={error} inferred={inferred}>
      <div className="flex h-11 items-center gap-4">
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          aria-describedby={describedBy(id, error, hint)}
          onChange={(event) => onChange(Number(event.target.value) / 100)}
          className="h-2 w-full accent-moss"
        />
        <output
          htmlFor={id}
          className="w-14 text-right text-sm text-ink tabular-nums"
        >
          {value === null ? "Not set" : `${percent}%`}
        </output>
      </div>
    </Shell>
  );
}