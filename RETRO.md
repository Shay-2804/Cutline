## 1. The hardest bug

- The hardest bug was a Vercel build that failed with sixteen type errors, all pointing at missing modules. The errors looked like a typing problem, because the "implicit any" lines were noise caused by the real issue: three files could not be found. Locally everything worked.

- I suspected a case-sensitivity problem in file names, since Windows ignores case and Vercel does not. I checked the names and they matched. Then I compared git ls-files src with what was on my disk. The files were missing from git. The cause was an earlier git add that listed a path that did not exist. When one path in a git add is wrong, git stages nothing, so that whole commit silently never happened. Later commits added single files, which is why some existed in the repo without their dependencies. I also found that some of my files sat in src/app/lib instead of src/lib, which is what made the listed path wrong.

- The fix was to move the files with git mv, update the imports, run npm run build locally, and commit everything. To prove it, I cloned the repository into a fresh folder, ran npm ci and the build, and it passed. What I learned is that a green local build only proves your folder works. A clean clone proves the repo works, and I now check that before pushing anything large.

## 2. A decision I reversed

- Partway through the week my Next.js config had Cache Components and partial prefetching turned on, along with a Turbopack rule for CSS. I had accepted those options while following suggestions to fix an early warning, without understanding what they changed.

- The warning on my report page said it had found uncached data during prerendering, and later the production build failed on that route. The page reads a report from the database on every request, which is exactly what that mode rejects unless the page is restructured. I considered restructuring with Suspense boundaries and explicit caching, but that mode also changes how route params and metadata work, I could not verify those rules against current documentation, and I had two days left.

- I reversed the decision: I removed all three options and went back to the default config, which renders the report page on demand. I confirmed the route showed as dynamic in the build output. The reason I could reverse it safely is that reports never change after creation, so caching them is an optimisation I can add later, at the edge, without a structural change. I wrote that down in ARCHITECTURE.md as the first step for scaling. The general lesson is not to adopt a framework option just to silence a warning.

## 3. How my intake prompt evolved

- The first thing to break in intake was not a tricky description. It was a configuration value. Every request fell back to the manual form, and the page only said AI intake was off. I added server logging that printed Google's error body and found it was rejecting my model setting: I had put the product name "Gemini" where the API needs an exact model identifier. I corrected the value, and I made the code refuse malformed names, so a bad setting now turns AI intake off cleanly instead of sending a broken request.

- The prompt itself was written against the example input from the brief: "a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." That one sentence contains four traps. "GPT-4-class" is not in my model list, so the prompt tells the model to pick the closest listed model from the same provider and mark it as inferred. "Long system prompt" gives no token count, so the prompt allows null instead of a guess, and every value the model estimates must be named in an "inferred" list, which the form shows as an Estimated badge for the user to check. "Nightly ... 200k tickets" is a per-night figure, so the prompt fixes a 30-day month for conversion and treats nightly jobs as able to wait, which feeds the batch-pricing lever. Finally, the description is wrapped in tags and declared to be data, so instructions hidden inside it are ignored.

- In code I trust none of this. Model ids that are not in the catalog become null, inferred flags on empty fields are dropped, and a response with a string where a number belongs is rejected whole instead of repaired. The same reasoning drove the failure path: one attempt, a 12-second timeout, and the manual form on any problem.


## 4. How I used AI coding tools 

- I used Claude in a chat window for the whole week: planning the architecture, drafting the cost engine, the API routes and the components, and explaining errors I pasted in. I wrote and ran every command myself, and I read the code before committing it.

- I did not trust it with facts that go stale or need evidence. Prices came from the providers' pricing pages and I compared them by hand, because AI summaries and third-party sites disagreed with the official pages for some providers. Quality tiers needed benchmark links I had to open myself. The customer conversations, the go-to-market plan and the unit economics assumptions had to come from real people and my own judgment.

- It was wrong in ways I caught. First, the SQL it gave me for the spend-cap function revoked access from every role but never granted it to the role my server uses, so the budget check failed with "permission denied" until I added the grant. Second, my commit commands used a path that did not match my folder layout, which silently skipped a commit and later broke my deployment. Third, it described a model name I could not find in Google's interface, so I looked up the real model identifier myself. Each time I found the problem by reading the server logs and checking what was actually on disk, not by re-asking. The pattern is that AI is quick at shaping code and unreliable about my specific environment, so I verify environment-specific details myself.

## 5. Self-rating

- **Discipline: 8/10.** I did the project everyday with discipline and adhered to the timeline and requirements of the task.
- **Code quality: 6/10.** Many things were new to me so i am not sure that code quality is top serving but yes i am improving day by day.
- **Design sense: 4/10.** i did not pay much attention to designing as its not my good side. I left it to Claude and focused more on the internal parts.
- **Problem-solving: 9/10.** I faced many issues but always solved it by giving time.Even though my ai limits used to hit i tried n things to try and see if it fixes the issues.
- **Product thinking: 5/10.** i am improving here but i think i need a lot more.