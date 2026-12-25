# Notes

## Decided without asking

- **Bumped Next.js 15.5.4 → 15.5.31.** The version in the brief has known
  critical vulnerabilities (including CVE-2025-66478, remote code execution),
  and this gets deployed to a public preview. Stayed on the 15.5 line to avoid
  a major upgrade.
- **Weekend bug:** List now shares `startOfWeek` with Week and Month, rather than
  patching its own copy, so the views can't drift apart again.
- **Past weeks are hidden in List;** they used to show up under "Later".
- **Overdue milestones stay in the lookahead,** first and flagged. The brief only
  covers the next 90 days, but late work is what a site manager can least afford
  to miss.
- **"Next 21 days" is today plus 20,** not three full weeks, so the first and last
  week can be partial.
- **Days with no work are skipped,** except today, which always shows.

## Would ask you

## With more time

- **Clear the remaining `npm audit` findings.** `sharp` and `postcss` come in
  through Next (the app doesn't use `next/image` and only compiles its own
  CSS); `vitest` and its dependencies are dev-only and need a major upgrade.
