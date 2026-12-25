import { Milestone } from "../data/seed";
import { fmtDay, fmtDue, isoOf } from "../lib/dates";
import { MILESTONE_WINDOW_DAYS, upcomingMilestones } from "../lib/lookahead";

export function Lookahead({ milestones, today }: { milestones: Milestone[]; today: Date }) {
  const upcoming = upcomingMilestones(milestones, today);
  const todayISO = isoOf(today);

  return (
    <section className="card">
      <h2 className="section-title">Milestones</h2>
      {upcoming.length === 0 && <p>No milestones due in the next {MILESTONE_WINDOW_DAYS} days.</p>}
      {upcoming.map((m) => (
        <div key={m.id} className="row">
          <span className="when">{fmtDay(m.due)}</span>
          <span className="title">{m.title}</span>
          <span className="meta">{m.jobName}</span>
          <span className={`chip${m.overdue ? " warn" : ""}`}>{fmtDue(m.due, todayISO)}</span>
        </div>
      ))}
    </section>
  );
}
