import { NextResponse } from "next/server";
import { buildEmail, sendEmail } from "@/app/lib/email";
import { clientIp, guardConfigured, hashIp } from "@/app/lib/guard";
import { leadSchema } from "@/app/lib/lead";
import { captureLead, markEmailed, type LeadFailure } from "@/app/lib/reports";
import { reportUrl } from "@/app/lib/site";

const MAX_BODY_CHARS = 4_000;

const FAILURES: Record<LeadFailure, { status: number; message: string }> = {
  not_found: { status: 404, message: "We could not find that report." },
  already_saved: {
    status: 409,
    message: "An email is already saved for this report.",
  },
  ip_limit: {
    status: 429,
    message: "Too many sign-ups from your network. Please try again in an hour.",
  },
  email_limit: {
    status: 429,
    message: "That address has already been used a few times today.",
  },
  daily_cap: {
    status: 503,
    message: "Sign-ups are paused for today. Your report link still works.",
  },
  unavailable: {
    status: 503,
    message: "We could not save that right now. Please try again shortly.",
  },
};

function failure(status: number, message: string) {
  return NextResponse.json({ status: "error", message }, { status });
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return failure(413, "That request is too large.");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return failure(400, "Send a JSON body.");
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return failure(400, "Please check the email address and try again.");
  }

  const lead = parsed.data;
  if (lead.website) return NextResponse.json({ status: "ok", emailed: true });

  if (!guardConfigured()) {
    console.error("lead unavailable: missing Supabase or hash configuration");
    return failure(503, FAILURES.unavailable.message);
  }

  const outcome = await captureLead({
    reportId: lead.reportId,
    email: lead.email,
    company: lead.company ?? null,
    role: lead.role ?? null,
    spendBand: lead.spendBand ?? null,
    intent: lead.intent,
    ipHash: hashIp(clientIp(request.headers)),
  });

  if (!outcome.ok) {
    const known = FAILURES[outcome.reason];
    return failure(known.status, known.message);
  }

  const message = buildEmail(lead.intent, reportUrl(lead.reportId));
  const sent = await sendEmail({ to: lead.email, ...message });
  if (sent) await markEmailed(lead.reportId);

  return NextResponse.json({ status: "ok", emailed: sent });
}