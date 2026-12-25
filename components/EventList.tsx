import { SEvent } from "../data/seed";
import { fmtDay } from "../lib/dates";
import { groupByWeek } from "../lib/grouping";
import { EventMeta } from "./EventMeta";

export function EventList({ events, today }: { events: SEvent[]; today: Date }) {
  const buckets = groupByWeek(events, today);

  return (
    <section className="card">
      {buckets.map((bucket) => (
        <div key={bucket.label} style={{ marginBottom: 20 }}>
          <h2 className="section-title">{bucket.label}</h2>
          {bucket.items.length === 0 && <p className="meta">Nothing scheduled.</p>}
          {bucket.items.map((e) => (
            <div key={e.id} className="row">
              <span className="when">{fmtDay(e.date)}</span>
              <span className="title">{e.title}</span>
              <EventMeta event={e} />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
