# Cutline

Cutline is a free web tool that shows engineers and founders what their LLM API bill could be. You describe your workload in a form or in plain English, and it returns a line-by-line cost breakdown, the cheaper models that meet your quality bar, the pricing levers you are missing and a shareable report.

**Live demo:** <https://cutline-topaz-nu.vercel.app/>

## Screenshots
![Home and intake](docs/screenshots/home.png)
![Report headline and chart](docs/screenshots/report-top.png)
![Line breakdown and options](docs/screenshots/report-lines.png)
![Share card](docs/screenshots/share-card.png)

## Quick start

Requirements: Node 22 or newer, a Supabase project, a Google AI Studio key, and (optional) a Resend key.

    git clone https://github.com/<your-username>/cutline.git
    cd cutline
    npm ci
    cp .env.example .env.local
    npm run dev

Fill in `.env.local`, run the SQL for the tables and functions (see the SQL block under "Database setup" below, or the sql/ folder if you add one), then open http://localhost:3000.

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

Deploy: import the repo into Vercel, add the same variables, set NEXT_PUBLIC_SITE_URL to the production URL, and redeploy.

### Environment variables
| Name | Purpose |
|---|---|
| NEXT_PUBLIC_SITE_URL | Public address, used for share links and preview images |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | Database, server only |
| LLM_API_KEY, LLM_MODEL | Intake model, server only |
| LLM_DAILY_CAP_USD | Daily AI spend cap, default 2, never above 4 |
| LLM_IP_HOURLY_LIMIT | AI calls per IP per hour, default 5 |
| IP_HASH_SALT | Salt for hashing IP addresses |
| RESEND_API_KEY, EMAIL_FROM | Transactional email |

Note: until a sending domain is verified, Resend delivers only to the account owner's address, so the email feature can be tested with that address.

## Database setup
(Paste the three SQL blocks from Days 3 to 5, or save them in a sql/ folder and link them.)

## Decisions
1. **Deterministic math, AI only at the edge.** An LLM reads the plain-English description and nothing else. Costs and recommendations are plain code with tests, so the numbers are reproducible and cannot be hallucinated.
2. **The server recomputes every report.** The client sends only validated workload lines, never a result, and reports are stored as snapshots with the price date. That blocks forged public pages and keeps old links stable when prices change.
3. **One atomic database function guards spend.** An advisory lock in Postgres checks the daily cap and the per-IP limit together. It is slower than an in-memory counter, but it is correct under concurrent requests and needs no extra service.
4. **No retries and a manual fallback.** One LLM attempt with a 12-second timeout keeps cost and latency bounded, and the form is a complete alternative whenever the AI is off, capped or wrong.
5. **Public by link, private by design.** Report pages show models, volumes and savings, never email or company, use unguessable ids and are not indexed. Free-text names are not stored, so a company name cannot leak through a line label.

## Documentation
See ARCHITECTURE.md, MODEL_TIERS.md, PRICING_SOURCES.md, PROMPTS.md, TESTS.md, BUILD_LOG.md, RETRO.md, GTM.md, UNIT_ECONOMICS.md, CUSTOMER_CONVERSATIONS.md, LANDING_COPY.md and METRICS.md.