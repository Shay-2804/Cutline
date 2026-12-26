import { MODELS } from "@/app/engine/catalog";
import { TASK_LABELS } from "@/app/engine/labels";
import type { ProviderId } from "@/app/engine/types";

export { QUALITY_LABELS, TASK_LABELS } from "@/app/engine/labels";

const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Open-weight on Groq",
};

const PROVIDER_ORDER: ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
];

export const MODEL_GROUPS = PROVIDER_ORDER.map((provider) => ({
  label: PROVIDER_LABELS[provider],
  options: MODELS.filter((model) => model.provider === provider).map(
    (model) => ({ value: model.id, label: model.name }),
  ),
}));

export const TASK_OPTIONS = Object.entries(TASK_LABELS).map(
  ([value, label]) => ({ value, label }),
);