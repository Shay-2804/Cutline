import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const HARD_CAP_USD = 4;

export type Reservation =
  | { allowed: true; usageId: number }
  | { allowed: false; reason: "daily_cap" | "ip_limit" | "unavailable" };

export function guardConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.IP_HASH_SALT,
  );
}

function getClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function dailyCap(): number {
  const configured = Number(process.env.LLM_DAILY_CAP_USD);
  const value = Number.isFinite(configured) && configured > 0 ? configured : 2;
  return Math.min(value, HARD_CAP_USD);
}

function ipLimit(): number {
  const configured = Number(process.env.LLM_IP_HOURLY_LIMIT);
  return Number.isInteger(configured) && configured > 0 ? configured : 5;
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${process.env.IP_HASH_SALT ?? ""}:${ip}`)
    .digest("hex");
}

export async function reserveBudget(
  ipHash: string,
  cost: number,
): Promise<Reservation> {
    const db = getClient();
  if (!db) {
    console.error("budget check failed: supabase client not configured");
    return { allowed: false, reason: "unavailable" };
  }
  const { data, error } = await db.rpc("reserve_llm_budget", {
    p_ip_hash: ipHash,
    p_cost: cost,
    p_daily_cap: dailyCap(),
    p_ip_limit: ipLimit(),
  });

    if (error || !Array.isArray(data) || data.length === 0) {
    console.error(
      "budget check failed:",
      error?.message ?? "empty response from reserve_llm_budget",
    );
    return { allowed: false, reason: "unavailable" };
  }

  const row = data[0] as {
    allowed: boolean;
    reason: string;
    usage_id: number | null;
  };
  if (row.allowed && row.usage_id !== null) {
    return { allowed: true, usageId: row.usage_id };
  }
  return {
    allowed: false,
    reason: row.reason === "ip_limit" ? "ip_limit" : "daily_cap",
  };
}

export async function settleUsage(
  usageId: number,
  actualCost: number,
): Promise<void> {
  const db = getClient();
  if (!db) return;
  await db.from("llm_usage").update({ cost_usd: actualCost }).eq("id", usageId);
}