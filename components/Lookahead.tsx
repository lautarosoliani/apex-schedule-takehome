import { Milestone, SEvent } from "../data/seed";
import { CrewConflict, findCrewConflicts } from "../lib/conflicts";
import { fmtDay, fmtDue, fmtTime, isoOf } from "../lib/dates";
import {
  MILESTONE_WINDOW_DAYS,
  upcomingMilestones,
  upcomingWork,
  WORK_WINDOW_DAYS,
} from "../lib/lookahead";

interface Props {
  events: SEvent[];
  milestones: Milestone[];
  today: Date;
}

export function Lookahead({ events, milestones, today }: Props) {
  return (
    <div className="lookahead">
      <Milestones milestones={milestones} today={today} />
      <Work events={events} today={today} />
    </div>
  );
}

function Milestones({ milestones, today }: Omit<Props, "events">) {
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

const dayId = (date: string) => `day-${date}`;

function Work({ events, today }: Omit<Props, "milestones">) {
  const weeks = upcomingWork(events, today);
  const conflicts = findCrewConflicts(weeks.flatMap((w) => w.days.flatMap((d) => d.events)));

  return (
    <section>
      <h2 className="section-title">Next {WORK_WINDOW_DAYS} days</h2>
      {conflicts.length > 0 && <ConflictSummary conflicts={conflicts} />}
      {weeks.map((week) => (
        <div key={week.start} className="card">
          <h3 className="section-title">Week of {fmtDay(week.start)}</h3>
          {week.days.map((day) => (
            <div key={day.date} id={dayId(day.date)} className={`day${day.isToday ? " today" : ""}`}>
              <div className="when">
                {fmtDay(day.date)}
                {day.isToday && <span className="chip">Today</span>}
              </div>
              <div className="events">
                {day.events.length === 0 && <span className="meta">Nothing scheduled.</span>}
                {day.events.map((e) => (
                  <div key={e.id} className="ev">
                    <span className="title">{e.title}</span>
                    <span className="meta">
                      {e.crew} · {e.jobName}
                      {e.time ? ` · ${fmtTime(e.time.start)}–${fmtTime(e.time.end)}` : ""}
                    </span>
                    {otherJobs(e, conflicts).map((job) => (
                      <span key={job} className="chip warn">
                        Also at {job}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

function ConflictSummary({ conflicts }: { conflicts: CrewConflict<SEvent>[] }) {
  const certain = conflicts.every((c) => c.level === "overlap");
  return (
    <p className="conflicts">
      <b>
        {conflicts.length} {certain ? "" : "possible "}crew conflict{conflicts.length > 1 ? "s" : ""}
      </b>
      {conflicts.map((c) => (
        <a key={`${c.date}-${c.crew}`} href={`#${dayId(c.date)}`}>
          {c.crew}, {fmtDay(c.date)}
          {c.level === "overlap" ? " (hours overlap)" : ""}
        </a>
      ))}
    </p>
  );
}

/** Names of the other jobs this event's crew is booked at that day, if it's in a conflict. */
function otherJobs(event: SEvent, conflicts: CrewConflict<SEvent>[]): string[] {
  const conflict = conflicts.find((c) => c.events.includes(event));
  const others = conflict?.events.filter((e) => e.jobId !== event.jobId) ?? [];
  return [...new Set(others.map((e) => e.jobName))];
}
