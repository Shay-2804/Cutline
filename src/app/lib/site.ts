export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export function reportUrl(id: string): string {
  return `${siteUrl()}/r/${id}`;
}