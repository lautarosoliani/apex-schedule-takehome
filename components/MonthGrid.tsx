"use client";

import { useMemo, useState } from "react";
import { SEvent } from "../data/seed";
import { addDays, fmtDay, fmtTime, isoOf, startOfWeek } from "../lib/dates";

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function MonthGrid({ events, today }: { events: SEvent[]; today: Date }) {
  const [monthOffset, setMonthOffset] = useState(0);

  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const gridStart = startOfWeek(base);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const todayISO = isoOf(today);

  const byDay = useMemo(() => {
    const m = new Map<string, SEvent[]>();
    for (const e of events) {
      const list = m.get(e.date) ?? [];
      list.push(e);
      m.set(e.date, list);
    }
    return m;
  }, [events]);

  return (
    <section>
      <div className="month-nav">
        <button onClick={() => setMonthOffset((v) => v - 1)} aria-label="Previous month">
          ‹
        </button>
        <span className="label">
          {MONTH_NAMES[base.getMonth()]} {base.getFullYear()}
        </span>
        <button onClick={() => setMonthOffset((v) => v + 1)} aria-label="Next month">
          ›
        </button>
      </div>

      <div className="month-grid">
        {DOW_LABELS.map((d) => (
          <div key={d} className="head">
            {d}
          </div>
        ))}
        {cells.map((d) => {
          const iso = isoOf(d);
          const dayEvents = byDay.get(iso) ?? [];
          const out = d.getMonth() !== base.getMonth();
          return (
            <div
              key={iso}
              className={`cell${out ? " out" : ""}${iso === todayISO ? " today" : ""}`}
            >
              <div className="dom">{d.getDate()}</div>
              {dayEvents.map((e) => (
                <div key={e.id} className="ev" title={`${e.title} — ${e.crew}`}>
                  {e.time ? `${fmtTime(e.time.start)} ` : ""}
                  {e.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
