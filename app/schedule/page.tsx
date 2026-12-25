"use client";

import { useEffect, useMemo, useState } from "react";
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
  // This page is prerendered at build time, so "today" is only known in the browser.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const seed = useMemo(() => today && makeSeed(today), [today]);

  function openTab(id: Tab) {
    setTab(id);
    window.scrollTo(0, 0); // the tabs are sticky, so this can happen far down a long view
  }

  return (
    <main>
      <header className="app-header">
        <h1>Schedule</h1>
        <span className="sub">All jobs · sample data</span>
      </header>

      <div className="tabs-bar">
        <nav className="tabs" aria-label="Schedule views">
          {TABS.map((t) => (
            <button key={t.id} data-active={tab === t.id} onClick={() => openTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="page">
        {today && seed && (
          <>
            {tab === "lookahead" && (
              <Lookahead events={seed.events} milestones={seed.milestones} today={today} />
            )}
            {tab === "week" && <WeekGrid events={seed.events} today={today} />}
            {tab === "month" && <MonthGrid events={seed.events} today={today} />}
            {tab === "list" && <EventList events={seed.events} today={today} />}
          </>
        )}

        <p className="footer-note">Sample data only.</p>
      </div>
    </main>
  );
}
