import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ReportData } from "@/app/engine/report";
import type { WorkloadLine } from "@/app/engine/types";
import { REPORT_ID_PATTERN, newReportId } from "./report-id";

const REPORTS_PER_HOUR = 15;

export type CreateOutcome =
  | { ok: true; id: string }
  | { ok: false; reason: "rate_limited" | "unavailable" };

export interface PublicReport {
  id: string;
  createdAt: string;
  data: ReportData;
}

function client(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function createReport(
  lines: WorkloadLine[],
  data: ReportData,
  ipHash: string,
): Promise<CreateOutcome> {
  const db = client();
  if (!db) return { ok: false, reason: "unavailable" };

  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count, error: countError } = await db
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  if (countError) {
    console.error("report count failed:", countError.message);
    return { ok: false, reason: "unavailable" };
  }
  if ((count ?? 0) >= REPORTS_PER_HOUR) {
    return { ok: false, reason: "rate_limited" };
  }

  const id = newReportId();
  const { error } = await db.from("reports").insert({
    id,
    ip_hash: ipHash,
    lines,
    result: data,
    monthly_savings: data.monthlySavings,
    annual_savings: data.annualSavings,
    current_monthly: data.currentMonthly,
    optimised_monthly: data.optimisedMonthly,
  });

  if (error) {
    console.error("report insert failed:", error.message);
    return { ok: false, reason: "unavailable" };
  }
  return { ok: true, id };
}

export async function getPublicReport(
  id: string,
): Promise<PublicReport | null> {
  if (!REPORT_ID_PATTERN.test(id)) return null;
  const db = client();
  if (!db) return null;

  const { data, error } = await db
    .from("reports")
    .select("id, created_at, result")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  const result = data.result as ReportData | null;
  if (!result || result.version !== 1 || !Array.isArray(result.lines)) {
    return null;
  }
  return { id: data.id as string, createdAt: data.created_at as string, data: result };
}