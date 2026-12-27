import { describe, expect, it } from "vitest";
import { buildEmail } from "./email";

const link = "https://example.com/r/Ab3_xY9-kLm2";

describe("buildEmail", () => {
  it("puts the report link in both the html and text versions", () => {
    const message = buildEmail("report", link);
    expect(message.html).toContain(link);
    expect(message.text).toContain(link);
  });

  it("tells call requesters that someone will follow up", () => {
    expect(buildEmail("call", link).text).toMatch(/arrange a time/i);
  });

  it("uses a different subject for each intent", () => {
    const subjects = (["report", "call", "price_alert"] as const).map(
      (intent) => buildEmail(intent, link).subject,
    );
    expect(new Set(subjects).size).toBe(3);
  });

  it("never prints an undefined value", () => {
    const message = buildEmail("price_alert", link);
    expect(message.html + message.text).not.toContain("undefined");
  });
});