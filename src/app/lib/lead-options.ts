export const INTENTS = ["report", "call", "price_alert"] as const;
export type Intent = (typeof INTENTS)[number];

export const ROLE_OPTIONS = [
  { value: "founder", label: "Founder or CEO" },
  { value: "eng_lead", label: "Engineering lead or CTO" },
  { value: "engineer", label: "Software engineer" },
  { value: "product", label: "Product or operations" },
  { value: "other", label: "Something else" },
];

export const SPEND_OPTIONS = [
  { value: "under_1k", label: "Under $1,000" },
  { value: "1k_5k", label: "$1,000 to $5,000" },
  { value: "5k_20k", label: "$5,000 to $20,000" },
  { value: "over_20k", label: "Over $20,000" },
  { value: "unsure", label: "Not sure yet" },
];