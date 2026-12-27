## Day 1 - 2026-12-22
**Hours worked:** Three Hours 

## Shipped today : Scaffolded the Next.js app with TypeScript and Tailwind.
- Added Zod and Vitest, with a currency formatter and its first tests.
- Set up a GitHub Actions workflow that runs lint, type-check and tests on every push to main, and got it green.
- Added .env.example and a placeholder landing page.
- Sent outreach messages to find three people who pay for LLM APIs.
  
## Learned:
- Newer Next.js versions generate global types like LayoutProps only when we run the dev server or build, so a type-check on a clean CI checkout fails even though it passes locally.
- Peer dependency conflicts should be fixed by aligning versions, not by forcing the install.

## Stuck on:  Three things cost me time.
- Vitest would not install because the scaffold pinned @types/node 20 while Vitest needed 22 or newer.
-  CI failed on a LayoutProps type error until I typed the layout props explicitly.
-  A later CI failure came from font loaders missing in layout.tsx after a partial edit.
  
## Tomorrow: Build the cost engine 
- typed model catalog for six providers
- the lever pipeline (downgrade or routing, then caching, batch, commitment) and at least eight tests. 



## Day 2 - 2026-12-23

**Hours worked:** Five Hours

## Shipped today: Built the cost engine and its test suite.

- Created a typed model catalog in `engine/catalog.ts` covering six providers: OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq.
- Added model specifications with input/output pricing, caching rates, batch discounts, model sizes and task-specific quality tiers.
- Implemented `levers.ts` with the cost calculation pipeline, including caching, batch processing, routing and committed-capacity discounts.
- Built `analyze.ts` to calculate current costs, optimized costs, monthly and annual savings, and savings breakdowns by lever.
- Added model ranking functionality to recommend eligible models based on task type and quality requirements.
- Wrote `engine.test.ts` with 12 test cases covering cost calculations, caching, batch discounts, lever ordering, quality requirements, savings calculations and workload aggregation.
- Created `PRICING_SOURCES.md` documenting model pricing and official provider sources.

## Learned:

- How to calculate LLM API costs using input and output tokens per million tokens.
- How different cost optimization levers work and how their savings can be calculated without double-counting.
- How to structure a typed model catalog using TypeScript interfaces and task-specific quality tiers.
- How caching and batch processing affect token costs and how to account for their interaction.
- Learned the difference between `git pull` and `git pull --rebase`, and how rebasing integrates remote commits while preserving local commits.

## Stuck on:

- Updated `BUILD_LOG.md` directly on GitHub and committed the changes.
- When I subsequently tried pushing my local changes to `PRICING_SOURCES.md`, Git rejected the push because the remote repository contained commits that my local branch didn't have.
- Initially didn't understand why Git was rejecting the push or how to synchronize the two branches.
- Learned that `git pull --rebase origin main` fetches remote changes and reapplies local commits on top of them.
- Also encountered an unstaged changes error during the rebase, which taught me to check `git status` and commit or stash local changes before rebasing.

## Tomorrow: Form and AI intake

- Build a multi-line workload form with `localStorage` persistence.
- Implement `/api/intake` with Zod-validated JSON output, timeout handling and fallback behaviour.
- Add a review step that clearly marks inferred values so users can verify them.
- Create `PROMPTS.md` to preserve every prompt version, including prompts that failed.
- Write tests for LLM output validation.


## Day 3 - 2026-12-24

**Hours worked:** Five Hours

## Shipped today: Form and AI intake.

- Zod schemas for workload lines and for the LLM's intake output, with a tidy step that nulls unknown model ids and removes false "inferred" flags.
- A server-side /api/intake route with a 1,500-character input limit, a 12-second timeout, no retries, and a manual-form fallback for every failure.
- A Postgres function that reserves LLM budget under an advisory lock, with a per-IP hourly limit and a daily spend cap clamped below $5 in code.
- The workload form with several lines, localStorage persistence that survives reloads and blocked storage, and an "Estimated" badge on values the AI inferred.
- About 20 tests covering intake validation and draft checking.

## Learned:

- A concurrency-safe spend cap has to live in the database, because checking and updating in application code lets two simultaneous requests both pass.
- Row level security only helps if the function permissions are also set deliberately, so the budget function is granted to the service role only. Gemini wants the bare model id in the request URL, and the AI Studio interface does not show it plainly.
- I had to research two things I had not done before: how to make the budget reservation atomic in Postgres, and how to persist form state without hydration errors, using useSyncExternalStore.

## Stuck on:

- Three things.
- First, I used the wrong Supabase key, so the budget check failed until I switched to the service role key. The function also had no execute grant for that role, which gave a permission denied error until I added it.
- Second, the model name. I first set LLM_MODEL to just "Gemini", which Google rejected as an invalid model format. AI Studio does not state the model id clearly, so I had to look up a valid one myself.
- Third, none of these showed on the page. The route only said AI intake was off until I added server logging and read the terminal.

## Tomorrow: Results page

- with the headline numbers, per-line breakdown and top three model options, the lever chart, saving reports to Supabase, and the public shareable URL with an Open Graph image.


## Day 4 - 2026-12-25

**Hours worked:** Half Hour

## Shipped today: Pushed the BUILD_LOG for Day 3

## Tomorrow: Continue with Result Page



## Day 5 - 2026-12-26

**Hours worked:** Six Hours

## Shipped today: The results flow end to end.

- A reports table in Supabase and a /api/report route that validates the workload, recomputes everything on the server and saves a snapshot, so a client can never submit its own savings figure.
- A public report page at /r/<id> with the headline savings, a lever waterfall chart drawn as accessible SVG, a per-line breakdown with a one-sentence reason, the top three model options with their trade-offs, and an assumptions panel.
- An honest low-savings state that says "already running lean" instead of inventing a number.
- A dynamic Open Graph image and Twitter card for each report.
- The calculate button now saves the report and opens its link. More tests for the report builder, the chart data and the report ids. First deployment to Vercel.

## Learned:

- Public report data must be separated from private columns in the query itself, so the public page selects only id, date and result and never touches email or company fields.
- Free-text line names can leak a company name, so public lines are named from the task and model instead. Cache Components mode in Next.js rejects pages that read a database on every request, and a config option added to silence one warning caused a build failure on a different route, so I went back to the default config.
- Vercel builds only what is in git, so a build can fail on files that exist locally. NEXT_PUBLIC variables are baked in at build time, so changing one needs a redeploy.

## Stuck on:

- Several things.
- The calculate button returned a 503 until I read the server logs to find the real cause.
- A warning about uncached data on the report page, which turned into a failed production build on /r/[id].
- A next.config file with Cache Components and a Turbopack CSS rule that I removed.
- The Vercel build failing with missing modules for the store and the form components: an earlier git add had listed a wrong path, so git skipped the whole commit and those files were never pushed, and I also had some files in src/app/lib instead of src/lib. I found it by comparing git ls-files with what was on disk, then confirmed the fix by building a clean clone.

## Tomorrow: Results page

- Email capture after the results, a transactional email with the report link, rate limiting on the lead form, and the price-drop signup for low-savings reports. Then fix any Lighthouse issues on the live URL.


## Day 6 - 2026-12-27
**Hours worked:** Four Hours

## Shipped today: Got the app deployed on Vercel.

- Fixed the report save flow, the production build and the share link.
- Report pages now render on demand with the default Next.js config. The share box builds its link from the visitor's own address instead of a build-time variable.
- The link preview card now shows the product name, after I checked that the share image and Open Graph tags were reaching the crawler. 
- Email capture on the report page: a form whose button changes by savings band (email me the report, request a call, or tell me when prices drop), a /api/lead route, and a transactional email through Resend. 
- Abuse protection on the lead form: a hidden honeypot, 5 sign-ups per IP per hour, 3 per address per day, an 80-a-day total cap and one email per report, all enforced by one Postgres function under an advisory lock. 
- Tests for lead validation and email content. 
- The required documents: pricing sources, model tiers, prompts, tests, architecture, landing copy, go-to-market, unit economics, metrics, retro and README. Screenshots.


## Learned:
- A 503 from an API route hides its cause from the browser, so the answer is in the server terminal and the route has to log it. 
- Vercel builds only what is committed, so a build can fail on files that exist locally. A single wrong path in a git add makes git stage nothing, so a whole commit can silently not happen.
- A NEXT_PUBLIC variable is baked in at build time, so changing it needs a redeploy. 
- Next.js Cache Components rejects pages that read a database on every request.
- Next.js replaces a page's openGraph object instead of merging it with the layout's, so the site name had to be set in both places. 
- A shared test sender in an email service only delivers to the account owner, and every provider restricts senders this way to stop abuse, so real delivery needs a verified domain. An email address field can be used to spam a third party, so the limits have to be per address as well as per IP, and the email body contains no text the visitor typed.

## Stuck on: 
- The calculate button returned a 503 until I read the terminal for the real error.
- A warning about uncached data on the report page turned into a failed production build on /r/[id], and my next.config had Cache Components, partial prefetching and a Turbopack CSS rule that I removed. 
- The Vercel build failed on missing store and form component modules because an earlier commit never happened, and some files sat in src/app/lib instead of src/lib. 
- The copied report link showed localhost, so I changed the share box to use the address the visitor is actually on.
- The preview card did not appear until I checked the public page, the image URL and the deployment settings. 
- A TypeScript error in the lead route came from my earlier rewrite of site.ts, which dropped the reportUrl helper. I could only send test emails to my own address because I had not verified a sending domain. 

## Tomorrow: 
- Submitted. If I continued, I would verify a sending domain, add benchmark links for every model tier and re-run saved reports when prices change.