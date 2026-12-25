"use client";

import { useMemo, useState } from "react";
import { makeSeed } from "../../data/seed";
import { Lookahead } from "../../components/Lookahead";
import { WeekGrid } from "../../components/WeekGrid";
import { MonthGrid } from "../../components/MonthGrid";
import { EventList } from "../../components/EventList";

type Tab = "lookahead" | "week" | "month" | "list";

const TABS: { id: Tab; label: string }[] = [
  { id: "lookahead", label: "Lookahead" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "list", label: "List" },
];

export default function SchedulePage() {
  const [tab, setTab] = useState<Tab>("lookahead");
  const today = useMemo(() => new Date(), []);
  const seed = useMemo(() => makeSeed(today), [today]);

  return (
    <main>
      <header className="app-header">
        <h1>Schedule</h1>
        <span className="sub">All jobs · sample data</span>
      </header>

      <nav className="tabs" aria-label="Schedule views">
        {TABS.map((t) => (
          <button key={t.id} data-active={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="page">
        {tab === "lookahead" && (
          <Lookahead events={seed.events} milestones={seed.milestones} today={today} />
        )}
        {tab === "week" && <WeekGrid events={seed.events} today={today} />}
        {tab === "month" && <MonthGrid events={seed.events} today={today} />}
        {tab === "list" && <EventList events={seed.events} today={today} />}

        <p className="footer-note">Sample data only.</p>
      </div>
    </main>
  );
}
