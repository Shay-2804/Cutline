export type LlmFailure = "not_configured" | "timeout" | "upstream" | "empty";

export class LlmError extends Error {
  readonly code: LlmFailure;

  constructor(code: LlmFailure, message: string) {
    super(message);
    this.name = "LlmError";
    this.code = code;
  }
}

export interface LlmReply {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    thoughtsTokenCount?: number;
  };
}

const TIMEOUT_MS = 12_000;
const MAX_OUTPUT_TOKENS = 1_500;
const INPUT_PER_M = 0.3;
const OUTPUT_PER_M = 2.5;

export const RESERVE_COST_USD = 0.01;

export function costOf(inputTokens: number, outputTokens: number): number {
  return (inputTokens * INPUT_PER_M + outputTokens * OUTPUT_PER_M) / 1_000_000;
}

export function llmConfigured(): boolean {
  return Boolean(process.env.LLM_API_KEY && process.env.LLM_MODEL);
}

export async function generateJson(
  system: string,
  user: string,
): Promise<LlmReply> {
  const key = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;
  if (!key || !model) {
    throw new LlmError("not_configured", "LLM is not configured");
  }

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: {
            temperature: 0,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
  } catch (error) {
    if (
      error instanceof DOMException &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new LlmError("timeout", "LLM request timed out");
    }
    throw new LlmError("upstream", "LLM request failed");
  }

   if (!response.ok) {
    let reason = "";
    try {
      const body = (await response.json()) as {
        error?: { message?: string; status?: string };
      };
      reason = [body.error?.status, body.error?.message]
        .filter(Boolean)
        .join(": ")
        .slice(0, 300);
    } catch {
      reason = "unreadable error body";
    }
    throw new LlmError(
      "upstream",
      `LLM responded with ${response.status}${reason ? ` (${reason})` : ""}`,
    );
  }

  let data: GeminiResponse;
  try {
    data = (await response.json()) as GeminiResponse;
  } catch {
    throw new LlmError("upstream", "LLM response was unreadable");
  }

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? "";
  if (!text.trim()) throw new LlmError("empty", "LLM returned no text");

  const usage = data.usageMetadata;
  return {
    text,
    inputTokens: usage?.promptTokenCount ?? 0,
    outputTokens:
      (usage?.candidatesTokenCount ?? 0) + (usage?.thoughtsTokenCount ?? 0),
  };
}