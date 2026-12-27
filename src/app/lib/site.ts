function withProtocol(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function siteUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  const production = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").trim();
  const raw = configured || production;
  if (!raw) return "http://localhost:3000";
  return withProtocol(raw).replace(/\/$/, "");
}
export function reportUrl(id: string): string {
  return `${siteUrl()}/r/${id}`;
}
