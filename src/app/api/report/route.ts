import { NextResponse } from "next/server";
import { z } from "zod";
import { buildReport } from "@/app/engine/report";
import { clientIp, guardConfigured, hashIp } from "@/app/lib/guard";
import { createReport } from "@/app/lib/reports";
import { workloadSchema } from "@/app/lib/schemas";

const MAX_BODY_CHARS = 20_000;
const bodySchema = z.object({ lines: workloadSchema });

function failure(message: string, status: number) {
  return NextResponse.json({ status: "error", message }, { status });
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return failure("That request is too large.", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return failure("Send a JSON body.", 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return failure("Some workload values are missing or out of range.", 400);
  }

    if (!guardConfigured()) {
    console.error("report unavailable: missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY or IP_HASH_SALT");
    return failure("Reports cannot be saved right now. Please try again shortly.", 503);
  }

  const data = buildReport(parsed.data.lines);
  const outcome = await createReport(
    parsed.data.lines,
    data,
    hashIp(clientIp(request.headers)),
  );

  if (!outcome.ok) {
    if (outcome.reason === "rate_limited") {
      return failure("You have created several reports in the last hour. Please try again later.", 429);
    }
    return failure("Reports cannot be saved right now. Please try again shortly.", 503);
  }

  return NextResponse.json({ status: "ok", id: outcome.id });
}