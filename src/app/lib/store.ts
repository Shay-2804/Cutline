"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { z } from "zod";
import { emptyDraft, type LineDraft } from "./draft";
import {
  MAX_DESCRIPTION_CHARS,
  intakeFieldSchema,
  qualitySchema,
  taskSchema,
} from "./schemas";

const STORAGE_KEY = "cutline:workload:v1";

const draftSchema = z.object({
  id: z.string(),
  label: z.string(),
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  task: taskSchema.nullable(),
  quality: qualitySchema.nullable(),
  prefixShare: z.number().nullable(),
  batchShare: z.number().nullable(),
  inferred: z.array(intakeFieldSchema),
});

const stateSchema = z.object({
  lines: z.array(draftSchema).min(1).max(8),
  intakeText: z.string().max(MAX_DESCRIPTION_CHARS),
});

export interface BuilderState {
  lines: LineDraft[];
  intakeText: string;
}

const listeners = new Set<() => void>();
let memory: string | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function subscribeNever() {
  return () => undefined;
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function writeRaw(value: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    memory = value;
  }
  listeners.forEach((listener) => listener());
}

function freshState(): BuilderState {
  return { lines: [emptyDraft("line-1")], intakeText: "" };
}

function parseState(raw: string | null): BuilderState {
  if (raw === null) return freshState();
  try {
    const parsed = stateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : freshState();
  } catch {
    return freshState();
  }
}

export function useBuilderState() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const state = useMemo(() => parseState(raw), [raw]);

  const update = useCallback((recipe: (current: BuilderState) => BuilderState) => {
    writeRaw(JSON.stringify(recipe(parseState(readRaw()))));
  }, []);

  const reset = useCallback(() => {
    writeRaw(JSON.stringify(freshState()));
  }, []);

  return { state, update, reset, hydrated };
}