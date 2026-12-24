import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clientIp,
  guardConfigured,
  hashIp,
  reserveBudget,
  settleUsage,
} from "@/app/lib/guard";
import { parseIntake } from "@/app/lib/intake";
import {
  LlmError,
  RESERVE_COST_USD,
  costOf,
  generateJson,
  llmConfigured,
} from "@/app/lib/llm";
import { buildSystemPrompt, buildUserPrompt } from "@/app/lib/prompt";
import { MAX_DESCRIPTION_CHARS } from "@/app/lib/schemas";

export const maxDuration = 20;

const bodySchema = z.object({
  description: z.string().trim().min(10).max(MAX_DESCRIPTION_CHARS),
});

type FallbackReason =
  | "unavailable"
  | "rate_limited"
  | "daily_cap"
  | "timeout"
  | "failed"
  | "invalid_output";

const MESSAGES: Record<FallbackReason, string> = {
  unavailable:
    "AI intake is switched off right now. The manual form below works the same way.",
  rate_limited:
    "You have used the AI intake several times in the past hour. Please use the manual form, or try again later.",
  daily_cap:
    "AI intake has reached its daily limit. Please use the manual form, or come back tomorrow.",
  timeout:
    "The AI took too long to respond. Please try again, or fill in the form yourself.",
  failed:
    "The AI could not read that description. Please try again, or fill in the form yourself.",
  invalid_output:
    "The AI returned something we could not use safely. Please fill in the form yourself.",
};

function fallback(reason: FallbackReason, status = 200) {
  return NextResponse.json(
    { status: "fallback", reason, message: MESSAGES[reason] },
    { status },
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { status: "error", message: "Send a JSON body." },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "error",
        message: `Describe your workload in 10 to ${MAX_DESCRIPTION_CHARS} characters.`,
      },
      { status: 400 },
    );
  }

   if (!llmConfigured() || !guardConfigured()) {
    console.error("intake unavailable:", {
      llm: llmConfigured(),
      guard: guardConfigured(),
    });
    return fallback("unavailable");
  }

  const reservation = await reserveBudget(
    hashIp(clientIp(request.headers)),
    RESERVE_COST_USD,
  );
  if (!reservation.allowed) {
    if (reservation.reason === "ip_limit") return fallback("rate_limited", 429);
    if (reservation.reason === "daily_cap") return fallback("daily_cap", 503);
    return fallback("unavailable");
  }

  try {
    const reply = await generateJson(
      buildSystemPrompt(),
      buildUserPrompt(parsed.data.description),
    );
    await settleUsage(
      reservation.usageId,
      costOf(reply.inputTokens, reply.outputTokens),
    );

    const result = parseIntake(reply.text);
    if (!result.ok) {
      console.error("intake output rejected:", result.reason, result.detail);
      return fallback("invalid_output");
    }
    return NextResponse.json({ status: "ok", lines: result.lines });
  } catch (error) {
    console.error(
      "intake failed:",
      error instanceof Error ? error.message : "unknown",
    );
    if (error instanceof LlmError && error.code === "timeout") {
      return fallback("timeout");
    }
    return fallback("failed");
  }
}