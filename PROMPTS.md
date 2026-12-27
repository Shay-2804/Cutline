# Prompts

## Intake prompt (plain English to workload lines)

Model: Gemini Flash-Lite class, temperature 0, JSON response mode, max 1,500 output tokens, 12-second timeout, no retries.

### System prompt
(Paste the full text built by buildSystemPrompt() in src/lib/prompt.ts, with the model list expanded.)

### User prompt
The description is wrapped in <workload_description> tags and treated as data.

### Output schema
(Paste draftLineSchema from src/lib/intake.ts.)

## Why it is written this way
- **Nulls over guesses.** If a value cannot be estimated, the model returns null and the form asks the user. A confident wrong number is worse than a blank field.
- **An "inferred" list.** The model must name every field it estimated, so the interface can mark those values as Estimated and the user reviews them before any cost is calculated.
- **Closed model list.** The prompt lists the exact model ids. Code then replaces any unknown id with null instead of trusting the model.
- **Task and quality mappings are spelled out** (for example "tagging" is extraction, "nightly" means batchShare can be high), so the same phrase gives the same result.
- **Injection rule.** The description is treated as data inside tags, and the prompt says to ignore instructions inside it.
- **The code never repairs output.** If a number comes back as a string or a share is outside 0 to 1, the whole response is rejected and the user gets the manual form.


Tests to run: a description with no numbers; "nightly job that tags 200k tickets" (monthly conversion); a model not in the list; a prompt-injection attempt; a description of 1,400 characters; a description in another language.