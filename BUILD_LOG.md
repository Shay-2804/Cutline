## Day 1 — 2026-12-22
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
