# Tests

Run all tests: `npm test`
Run in watch mode: `npx vitest`

| File | What it covers | Tests |
|---|---|---|
| src/app/engine/engine.test.ts | Cost math per million tokens; caching blends reads and writes and never costs more than not caching; batch discounts only the waiting share and is ignored without a batch API; **levers are not double counted** (caching is priced on the recommended model, steps add up exactly to total savings, committed discount applies last); frontier workloads stay on tier 1 and skip routing; an already-cheapest setup reports no model savings; workload totals sum correctly | 12 |
| src/app/engine/report.test.ts | Report totals match the engine; at most three options, cheapest first; reason names the recommended model; honest "already cheapest" wording; no email or company in public data; unverified-price flag; high band; headline change text | 9 |
| src/app/lib/intake.test.ts | **Validation of LLM output**: accepts valid JSON, fenced JSON; rejects non-JSON, shares outside 0 to 1, strings instead of numbers, empty or oversized line lists; replaces unknown model ids; cleans inferred flags | 9 |
| src/app/lib/draft.test.ts | Form draft checking and readiness; required vs out-of-range messages; whole-number rule; intake lines get unique ids | 6 |
| src/app/lib/waterfall.test.ts | Chart rows start at today, skip empty levers, chain correctly | 2 |
| src/app/lib/report-id.test.ts | Report ids are 12 url-safe characters, unique, and bad shapes are rejected | 3 |
| src/app/lib/lead.test.ts | Lead validation: email normalised, report id shape, spend band and intent whitelist, honeypot kept | 5 |
| src/app/lib/email.test.ts | Email contains the link, call follow-up, distinct subjects, no undefined values | 4 |
| src/app/lib/format.test.ts | Currency formatting | 3 |

CI runs lint, type-check and tests on every push to main (.github/workflows/ci.yml).