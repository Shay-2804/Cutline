# Model quality tiers

Tier 1 = frontier-class for this task. Tier 2 = strong, good enough for most production use. Tier 3 = fast and light, fine for simple or high-volume work. A dash means I do not recommend the model for that task.

The cost engine only recommends a model if its tier for the task meets the quality requirement: "must stay frontier" needs tier 1, "good enough" allows tier 1 or 2, "cheapest that works" allows any tier.

## Where I used judgment
- Tiers are assigned per model size class (flagship, mid, small) and adjusted per task, not from one benchmark score per task. Public benchmarks do not cover all six task types for every model.
- Classification and extraction are easy tasks, so small models get tier 2 there and tier 3 elsewhere.
- Small models are not recommended for agentic work, because multi-step tool use degrades quickly with model size.
- Where two sources disagreed I took the lower placement.

## Placements

| Model | Chat | Extraction | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|
| GPT-6.3 Astra, Claude Fable 5.2, Gemini 4 Argon, Mistral Large 4 | 1 | 1 | 1 | 1 | 1 | 1 |
| GPT-6.2 Sol, Claude Sonnet 5.6, Gemini 3.8 Flash | 2 | 1 | 2 | 2 | 2 | 2 |
| DeepSeek V4 Pro, GPT-OSS 120B (Groq) | 2 | 1 | 2 | 2 | 2 | 2 |
| Mistral 5 Flash | 2 | 1 | 2 | 2 | 2 | 2 |
| GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral 5 Nano, DeepSeek V4.1 Flash | 3 | 2 | 3 | 3 | 3 | - |
| GPT-OSS 20B (Groq) | 3 | 2 | 3 | 3 | 3 | - |
| Llama 3.1 8B (Groq) | 3 | 2 | 3 | - | 3 | - |

## Public sources

All links below were opened during research on **2026-12-27**. Provider documentation is the primary source for model names, intended positioning, supported features, and lifecycle. Independent benchmark sources are used only for the dimensions they actually evaluate.

### Provider model documentation

- **OpenAI - Models:** https://developers.openai.com/api/docs/models  
  Confirms GPT-6.3 Astra, GPT-6.2 Sol, and GPT-6 Luna as current API model choices and describes their relative intended use. Used for model identity and broad size/positioning.
- **OpenAI - Model selection guide:** https://developers.openai.com/api/docs/guides/model-selection  
  Describes Astra for complex coding/research, Sol for everyday work and multistep workflows, and Luna for frequent bounded tasks. Used as broad task-positioning evidence, not as a per-task benchmark.
- **Anthropic - Models overview:** https://platform.claude.com/docs/en/models/overview  
  Lists Claude Fable 5.2, Claude Opus 5.5/5.6, Sonnet 5.5/5.6, and Haiku 5.5; identifies Fable for demanding reasoning/long-horizon agentic work and Haiku for high-volume classification, extraction, and routing. The matrix uses Fable, Sonnet, and Haiku as the flagship/mid/small comparison set.
- **Google - Choose a Gemini model:** https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model  
  Positions Gemini 4 Argon for deep frontier reasoning, Gemini 3.8 Flash for autonomous coding agents, and Gemini 3.5 Flash-Lite for high-volume classification, routing, extraction, and lightweight subagents.
- **Google - Gemini models catalogue:** https://docs.cloud.google.com/gemini/platform/models/google-models  
  Confirms the broader model family and current model descriptions.
- **Google - Gemini 3.8 Flash developer guide:** https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-8-flash  
  Describes Gemini 3.8 Flash as a workhorse for long-horizon coding and autonomous agents and reports provider-published results for Terminal-Bench 2.1 and SWE-Bench Pro. These results support its coding/agentic placement, not every task column.
- **Mistral - Models catalogue:** https://docs.mistral.ai/models  
  Lists Mistral Large 4 as its most capable model for agentic coding and cybersecurity; Mistral 5 Flash as a model balancing frontier intelligence, speed, and cost for agentic/coding workloads; Mistral 5 Nano as a compact model for high-volume, latency- and cost-sensitive reasoning/agentic workloads; and Mistral Small 4.
- **Mistral - Model features and specifications:** https://docs.mistral.ai/inference/model-features  
  Provides feature and specification comparisons for the current model family. Used to verify that the listed model family is documented by the provider.
- **DeepSeek - Models and pricing:** https://api-docs.deepseek.com/quick_start/pricing/  
  Documents the current `deepseek-v4-pro` and `deepseek-flash` API choices, with the latter served by DeepSeek V4.1 Flash. The page documents model capabilities including tool calls and JSON output. It does not publish a complete task-by-task quality comparison.
- **Groq - Supported models:** https://console.groq.com/docs/models  
  Lists GPT-OSS 120B and GPT-OSS 20B as production models and provides their supported model IDs and serving details.
- **Groq - Model deprecations:** https://console.groq.com/docs/deprecations  
  Records the shutdown of `llama-3.1-8b-instant` for free/developer-tier usage and recommends GPT-OSS 20B as a replacement. Used to exclude the old Llama 3.1 8B entry as a current default.

### Independent benchmark and evaluation sources

- **Artificial Analysis - Intelligence Index v5.1 announcement (2026-12-18):** https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1  
  Describes the index's evaluation composition and reports the relative frontier positioning of Claude Fable 5.2 and GPT-6.3 Astra at publication. The index includes a mix of reasoning, coding, agentic, and knowledge-work evaluations; it is not a direct score for every task in this application's taxonomy.
- **Artificial Analysis - Intelligence Index leaderboard:** https://artificialanalysis.ai/leaderboards/models  
  Use the live leaderboard to re-check current model positioning before changing tiers. Record the index version, model variant, reasoning effort, score, and date when making a placement change.
- **SWE-bench Verified:** https://www.swebench.com/  
  A benchmark for resolving real GitHub issues. Relevant to software-engineering/code-agent claims, not general chat, extraction, or summarisation.
- **LiveBench:** https://livebench.ai/  
  A contamination-aware benchmark with task categories including reasoning, coding, mathematics, language, and data analysis. Use the category closest to the product workload rather than treating its aggregate score as universal quality.

## Per-model evidence and interpretation

| Model | Evidence used | What the evidence supports | Judgment still required |
|---|---|---|---|
| GPT-6.3 Astra | [OpenAI model page](https://developers.openai.com/api/docs/models); [OpenAI selection guide](https://developers.openai.com/api/docs/guides/model-selection); [Artificial Analysis Index v5.1](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1) | Flagship positioning for complex reasoning, coding, and research; independent broad capability comparison. | Tier 1 across every task is a conservative product heuristic, not proof of equal superiority in all six tasks. |
| GPT-6.2 Sol | [OpenAI model page](https://developers.openai.com/api/docs/models); [selection guide](https://developers.openai.com/api/docs/guides/model-selection) | Everyday work, coding, documents, and multistep workflows. | Tier 1 for extraction and Tier 2 elsewhere are judgment calls; verify extraction exactness and RAG faithfulness. |
| GPT-6 Luna | [OpenAI model page](https://developers.openai.com/api/docs/models); [selection guide](https://developers.openai.com/api/docs/guides/model-selection) | Frequent, bounded tasks such as extraction and triage. | Tier 2 extraction and Tier 3 elsewhere are heuristic; not recommended for open-ended agentic workflows. |
| Claude Fable 5.2 | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview); [Artificial Analysis Index v5.1](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1) | Demanding reasoning and long-horizon agentic work; strong broad benchmark positioning. | Tier 1 in every task is an initial assumption; run task-specific tests. |
| Claude Sonnet 5.6 | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) | Sonnet is positioned as the speed/intelligence balance; current overview lists the Sonnet 5.6 family. | Tier 1 extraction and Tier 2 other tasks are judgment; validate structured extraction and code correctness. |
| Claude Haiku 5.5 | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) | High-volume, latency-sensitive classification, extraction, and routing. | Tier 2 extraction and Tier 3 other tasks are judgment; no open-ended agentic recommendation. |
| Gemini 4 Argon | [Google model selection](https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model); [Google model catalogue](https://docs.cloud.google.com/gemini/platform/models/google-models) | Google describes Argon as a frontier model for deep reasoning and complex work. | Tier 1 across all tasks is a heuristic pending workload-specific evaluations. |
| Gemini 3.8 Flash | [Google model selection](https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model); [developer guide](https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-8-flash) | Workhorse for long-horizon coding and autonomous agents; provider-published coding/agentic benchmark results. | Tier 2 across tasks is judgment; do not infer extraction or RAG accuracy from coding benchmarks. |
| Gemini 3.5 Flash-Lite | [Google model selection](https://docs.cloud.google.com/gemini/platform/models/gemini/choosing-a-model); [model catalogue](https://docs.cloud.google.com/gemini/platform/models/google-models) | High-volume classification, routing, extraction, and lightweight subagents. | Tier 2 extraction and Tier 3 elsewhere are judgment; exclude from open-ended agentic recommendations. |
| Mistral Large 4 | [Mistral model catalogue](https://docs.mistral.ai/models) | Provider describes it as its most capable model for agentic coding and cybersecurity. | Tier 1 across all task types is judgment beyond those stated strengths. |
| Mistral 5 Flash | [Mistral model catalogue](https://docs.mistral.ai/models); [release notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview/) | Provider describes frontier intelligence and a focus on agentic/coding workloads. | Tier 2 general placement and Tier 1 extraction are judgment; test against the actual task set. |
| Mistral 5 Nano | [Mistral model catalogue](https://docs.mistral.ai/models); [release notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview/) | Compact model positioned for high-volume, cost-sensitive reasoning and agentic workloads. | Tier 2 extraction and Tier 3 elsewhere are judgment; Tier 3 agentic is allowed only for constrained workflows. |
| DeepSeek V4 Pro | [DeepSeek model/pricing page](https://api-docs.deepseek.com/quick_start/pricing/) | Confirms current V4 Pro model and support for tool calls / structured JSON output. | Tier 1 placements are conservative assumptions; the cited page is not a task-quality leaderboard. |
| DeepSeek V4.1 Flash | [DeepSeek model/pricing page](https://api-docs.deepseek.com/quick_start/pricing/); [Mistral catalogue entry](https://docs.mistral.ai/models) | Confirms the current Flash model naming and its efficient long-context/coding/agentic positioning. | Tier 2 extraction and Tier 3 other tasks are judgment; verify exactness and tool reliability before routing. |
| GPT-OSS 120B on Groq | [Groq supported models](https://console.groq.com/docs/models) | Confirms production availability and model size; Groq describes it as an open-weight reasoning-capable model. | Tier 1 extraction and Tier 2 elsewhere are judgment; provider availability does not establish quality. |
| GPT-OSS 20B on Groq | [Groq supported models](https://console.groq.com/docs/models); [Groq deprecations](https://console.groq.com/docs/deprecations) | Confirms production availability and that Groq recommends it as a replacement for the retired Llama 3.1 8B route. | Tier 2 extraction and Tier 3 elsewhere are judgment; not recommended for open-ended agentic work. |