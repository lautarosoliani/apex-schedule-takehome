"use client";

import { useMemo, useState } from "react";
import { SEvent } from "../data/seed";
import { addDays, fmtDay, fmtTime, isoOf, startOfWeek } from "../lib/dates";
import { EventMeta } from "./EventMeta";

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MAX_DOTS = 4; // what fits in a phone-sized cell

export function MonthGrid({ events, today }: { events: SEvent[]; today: Date }) {
  const [monthOffset, setMonthOffset] = useState(0);

  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const gridStart = startOfWeek(base);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const todayISO = isoOf(today);
  // Phones only: the grid shows dots, and the picked day's events are listed below it.
  const [selected, setSelected] = useState(todayISO);

  const byDay = useMemo(() => {
    const m = new Map<string, SEvent[]>();
    for (const e of events) {
      const list = m.get(e.date) ?? [];
      list.push(e);
      m.set(e.date, list);
    }
    return m;
  }, [events]);
  const selectedEvents = byDay.get(selected) ?? [];

  function changeMonth(step: number) {
    const offset = monthOffset + step;
    setMonthOffset(offset);
    // Keep the picked day in view: today in its own month, otherwise the 1st.
    const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    setSelected(offset === 0 ? todayISO : isoOf(first));
  }

  return (
    <section>
      <div className="month-nav">
        <button onClick={() => changeMonth(-1)} aria-label="Previous month">
          ‹
        </button>
        <span className="label">
          {MONTH_NAMES[base.getMonth()]} {base.getFullYear()}
        </span>
        <button onClick={() => changeMonth(1)} aria-label="Next month">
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
              className={`cell${out ? " out" : ""}${iso === todayISO ? " today" : ""}${iso === selected ? " selected" : ""}`}
            >
              <div className="dom">{d.getDate()}</div>
              <div className="dots" aria-hidden="true">
                {dayEvents.slice(0, MAX_DOTS).map((e) => (
                  <i key={e.id} />
                ))}
              </div>
              <button
                className="pick"
                aria-label={`${fmtDay(iso)}, ${dayEvents.length} scheduled`}
                aria-pressed={iso === selected}
                onClick={() => setSelected(iso)}
              />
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

      <div className="card month-day" aria-live="polite">
        <h2 className="section-title">
          {fmtDay(selected)}
          {selected === todayISO && " · Today"}
        </h2>
        {selectedEvents.length === 0 && <span className="meta">Nothing scheduled.</span>}
        {selectedEvents.map((e) => (
          <div key={e.id} className="row">
            <span className="title">{e.title}</span>
            <EventMeta event={e} />
          </div>
        ))}
      </div>
    </section>
  );
}
