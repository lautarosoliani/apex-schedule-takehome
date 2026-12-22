import { SEvent } from "../data/seed";
import { addDays, fmtDay, fmtTime, isoOf, startOfWeek } from "../lib/dates";

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WeekGrid({ events, today }: { events: SEvent[]; today: Date }) {
  const weekStart = startOfWeek(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const todayISO = isoOf(today);

  return (
    <section>
      <h2 className="section-title">Week of {fmtDay(isoOf(weekStart))}</h2>
      <div className="week-grid">
        {days.map((d, i) => {
          const iso = isoOf(d);
          const dayEvents = events
            .filter((e) => e.date === iso)
            .sort((a, b) => (a.time?.start ?? "").localeCompare(b.time?.start ?? ""));
          return (
            <div key={iso} className={`col${iso === todayISO ? " today" : ""}`}>
              <h3>
                {DOW_LABELS[i]} {d.getDate()}
              </h3>
              {dayEvents.length === 0 && <span className="meta">—</span>}
              {dayEvents.map((e) => (
                <div key={e.id} className="ev">
                  <b>{e.title}</b>
                  <span>
                    {e.crew}
                    {e.time ? ` · ${fmtTime(e.time.start)}–${fmtTime(e.time.end)}` : ""}
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
