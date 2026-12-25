import { SEvent } from "../data/seed";
import { fmtTime } from "../lib/dates";

/** Crew, job and time window: one line on desktop, one line each on phones. */
export function EventMeta({ event }: { event: SEvent }) {
  return (
    <span className="meta event-meta">
      <span>{event.crew}</span>
      <span>{event.jobName}</span>
      {event.time && (
        <span>
          {fmtTime(event.time.start)}–{fmtTime(event.time.end)}
        </span>
      )}
    </span>
  );
}
