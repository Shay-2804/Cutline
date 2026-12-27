import { PRICED_ON } from "@/app/engine/meta";
import type { Intent } from "./lead-options";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const OPENERS: Record<Intent, { subject: string; lead: string }> = {
  report: {
    subject: "Your Cutline LLM cost report",
    lead: "Here is the report you asked us to save.",
  },
  call: {
    subject: "Your Cutline report and call request",
    lead: "Here is your report. We have passed your call request to Meterline, and someone will email you to arrange a time.",
  },
  price_alert: {
    subject: "We will tell you when LLM prices drop",
    lead: "You are on the list. We will email you when a cheaper option appears for your stack. Your report is saved here in the meantime.",
  },
};

export function buildEmail(
  intent: Intent,
  reportLink: string,
): Omit<EmailMessage, "to"> {
  const { subject, lead } = OPENERS[intent];
  const note = `Anyone with the link can see the models, volumes and savings in the report. Prices were checked on ${PRICED_ON}, so treat the numbers as a snapshot.`;
  const footer =
    "You received this because this address was entered on Cutline. If that was not you, you can ignore this email.";

  const text = `${lead}\n\n${reportLink}\n\n${note}\n\n${footer}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1c1b19;line-height:1.6">
<p style="font-size:14px;letter-spacing:2px;text-transform:uppercase;color:#6b675f;margin:0 0 16px">Cutline</p>
<p style="margin:0 0 20px">${lead}</p>
<p style="margin:0 0 24px"><a href="${reportLink}" style="background:#2f5d50;color:#faf8f4;text-decoration:none;padding:12px 22px;border-radius:999px;display:inline-block">Open your report</a></p>
<p style="font-size:14px;color:#6b675f;margin:0 0 12px">${note}</p>
<p style="font-size:12px;color:#6b675f;margin:0">${footer}</p>
</div>`;

  return { subject, html, text };
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 200);
      console.error("email send failed:", response.status, detail);
      return false;
    }
    return true;
  } catch {
    console.error("email send failed: network error or timeout");
    return false;
  }
}