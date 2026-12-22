# Apex Schedule — take-home

Welcome. This is a small cut of our construction-management product: the
Schedule, with three existing views (Week, Month, List) and sample data.

- **Stack:** Next.js (App Router) · React · TypeScript. No database — data
  comes from `data/seed.ts`.
- **Run it:**

  ```
  npm install
  npm run dev        # http://localhost:3000/schedule
  npm test           # unit tests
  npm run typecheck
  ```

## Known issue (from the field)

> "Looking at the schedule List on a Friday afternoon, the weekend jobs sit in
> the wrong week — the week grid puts them one way and the list puts them the
> other." — Sam, site manager

## Your task

1. **Build the three-week lookahead**, per `design/lookahead-mockup.md`.
2. **Fix the weekend bug** above.

Ground rules:

- Match the existing visual language. `styles/tokens.css` is the source for
  color, type, spacing and radii.
- Keep `npm run typecheck`, `npm test` and `npm run build` green.
- Working on desktop and phone sizes matters; pixel-perfection does not.
- **Using AI is fine and expected.** We'll talk through your decisions
  afterward, so make them yours.

## Time box

3–5 hours. Don't gold-plate.

## What to hand back

1. The code.
2. **A live preview link** (Vercel or similar) so we can click through it on
   desktop and phone without running anything locally.
3. Half a page, three headings:
   - **Decided without asking** — calls you made that the brief didn't cover.
   - **Would ask you** — what you'd want answered before this ships.
   - **With more time** — what you'd change or harden.
