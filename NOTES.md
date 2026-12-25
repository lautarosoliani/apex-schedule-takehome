# Notes

## Decided without asking

- **Lookahead is the first, default tab.** That is how I read "at the top of
  Schedule".
- **Overdue milestones stay visible,** first and flagged. Late work is what a site
  manager can least afford to miss.
- **"Next 21 days" is today plus 20,** so the first and last week can be partial.
  Days with no work are skipped, except today.
- **Possible crew conflicts are flagged.** The sample data books one crew at two
  jobs on the same day. It says "possible" because one booking has no hours.
- **Cards use `--radius-md` (16), not 12.** The mockup and `tokens.css` disagree;
  I followed the tokens.
- **Weekend bug:** List now shares `startOfWeek` with Week and Month instead of
  patching its own copy. "Next week" was also always empty; fixed. Past weeks no
  longer show up under "Later".
- **Month on phones** shows dots, with the selected day's work below. It used to
  run off the screen.
- **Next.js 15.5.4 → 15.5.31,** for known critical vulnerabilities, since this
  goes on a public URL.

## Would ask you

- What are the two or three scheduling problems that hurt your site managers most?
  I'd build next around those, so they stay in control of the schedule: for
  example, a panel to review and resolve conflicts.
- When a crew is booked at two jobs on the same day, is that normal (they split
  up) or always a mistake? That decides between a hint and an alert.
- How many jobs run at once in real life? The sample has 3; with 30, this view
  needs filters by job and crew.

## With more time

- Let people resolve conflicts, not just see them, and handle shifts that cross
  midnight.
- Add a timeline (Gantt) view, like Jira's: how long each task takes, what depends
  on what, and which dates move when something slips.
- Clear the remaining `npm audit` findings: Vitest (dev only) needs a major
  upgrade; `sharp` and `postcss` come in through Next.
