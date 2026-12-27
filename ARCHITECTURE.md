# Architecture

## System diagram

```mermaid
flowchart LR
  V[Visitor] --> W[Next.js app on Vercel]
  W -->|plain-English text| I[/api/intake/]
  I --> B[(Postgres: reserve_llm_budget)]
  I --> L[Gemini API]
  L --> I
  I -->|validated draft lines| W
  W -->|reviewed lines| R[/api/report/]
  R --> E[Cost engine: deterministic TypeScript]
  R --> D[(Postgres: reports)]
  D --> P[Public page /r/id and OG image]
  P --> LD[/api/lead/]
  LD --> D
  LD --> M[Resend email]
```

## Data flow, from plain English to final report
1. The visitor types a description (max 1,500 characters).
2. /api/intake validates the length, then asks Postgres to reserve a worst-case cost. One atomic function checks the daily cap and the per-IP limit.
3. The LLM returns JSON. The code parses it against a Zod schema and cleans it (unknown models become null, inferred flags only for filled fields). Any failure returns a clear message and the manual form.
4. The visitor reviews and edits the extracted lines. Values the AI estimated are marked "Estimated". Nothing is priced yet.
5. /api/report revalidates the lines, runs the cost engine on the server, and stores a snapshot with the price date. The client never sends a result.
6. The visitor is redirected to /r/<id>, which reads only the public columns and renders headline numbers, chart, per-line breakdown, top options and assumptions. next/og draws the share image from the same snapshot.
7. Only after seeing results can they leave an email. /api/lead stores it, enforces limits, and sends a link by email.

## Why this stack
- **Next.js and TypeScript:** server routes keep keys off the client, server rendering gives public report pages real link previews, next/og makes share images, and Vercel deploys it with no setup. TypeScript catches mistakes in pricing tables at compile time.
- **Zod:** one schema language for the form, API bodies and LLM output.
- **Postgres on Supabase:** reports, leads and the spend ledger need atomic checks, which a single SQL function with an advisory lock gives without extra infrastructure.
- **Hand-built SVG chart:** no chart library, smaller bundle, fully accessible, and the same data drives a hidden table for screen readers.
- **Vitest and GitHub Actions:** fast tests and a green check on every push.

## How LLM cost and latency are bounded
- The LLM is used in one place only, and the app works fully without it.
- Input is capped at 1,500 characters and output at 1,500 tokens.
- One attempt per request, 12-second timeout, no retries.
- Each call reserves $0.01 up front and settles to actual cost; the daily cap defaults to $2 and is clamped to $4 in code.
- 5 AI calls per IP per hour; IPs are stored only as salted hashes.
- When the cap is hit, the user sees "AI intake has reached its daily limit" and the manual form.
- A cheap, fast model is enough, because the job is extraction.

## What I would change for 10,000 reports a day
- That is about one report every nine seconds on average, so the database is not the problem. Peaks and abuse are.
- Cache report pages and share images at the edge, because a report never changes after it is created.
- Move rate limits and the spend counter to Redis or an edge store; the single advisory lock serialises every LLM call.
- Put email sending on a queue with retries, and add a CAPTCHA on the lead form.
- Add a connection pooler, error tracking and alerts on the daily LLM spend.
- Store prices in the database with effective dates, and re-run saved reports when a provider changes a price.