import { randomBytes } from "node:crypto";

export const REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export function newReportId(): string {
  return randomBytes(9).toString("base64url");
}