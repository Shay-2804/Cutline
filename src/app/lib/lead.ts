import { z } from "zod";
import { INTENTS } from "./lead-options";
import { REPORT_ID_PATTERN } from "./report-id";

const ROLES = ["founder", "eng_lead", "engineer", "product", "other"] as const;
const BANDS = ["under_1k", "1k_5k", "5k_20k", "over_20k", "unsure"] as const;

export const leadSchema = z.object({
  reportId: z.string().regex(REPORT_ID_PATTERN),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(80).optional(),
  role: z.enum(ROLES).optional(),
  spendBand: z.enum(BANDS).optional(),
  intent: z.enum(INTENTS),
  website: z.string().max(200).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;