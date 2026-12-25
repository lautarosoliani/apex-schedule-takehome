// Finds crews booked at more than one job on the same day.

import { DayISO } from "./dates";

interface Booking {
  date: DayISO;
  crew: string;
  jobId: string;
  time?: { start: string; end: string };
}

/**
 * "overlap": two timed events at different jobs share some time.
 * "same-day": at least one has no time window, so a clash is possible, not certain.
 */
export type ConflictLevel = "overlap" | "same-day";

export interface CrewConflict<T> {
  date: DayISO;
  crew: string;
  level: ConflictLevel;
  /** Only the events that clash, in input order. */
  events: T[];
}

/** How two events of the same crew and day clash, or null if they don't. */
function clash(a: Booking, b: Booking): ConflictLevel | null {
  if (a.jobId === b.jobId) return null;
  if (!a.time || !b.time) return "same-day";
  // "HH:MM" strings compare chronologically. Back-to-back windows don't overlap.
  return a.time.start < b.time.end && b.time.start < a.time.end ? "overlap" : null;
}

/** One entry per crew and day, sorted by date and then crew. */
export function findCrewConflicts<T extends Booking>(events: T[]): CrewConflict<T>[] {
  const byCrewDay = new Map<string, T[]>();
  for (const e of events) {
    const key = `${e.date}|${e.crew}`;
    const group = byCrewDay.get(key);
    if (group) group.push(e);
    else byCrewDay.set(key, [e]);
  }

  const conflicts: CrewConflict<T>[] = [];
  for (const group of byCrewDay.values()) {
    const clashing = new Set<T>();
    let level: ConflictLevel = "same-day";
    group.forEach((a, i) => {
      for (const b of group.slice(i + 1)) {
        const found = clash(a, b);
        if (!found) continue;
        clashing.add(a).add(b);
        if (found === "overlap") level = "overlap";
      }
    });
    if (clashing.size === 0) continue;
    const { date, crew } = group[0];
    conflicts.push({ date, crew, level, events: group.filter((e) => clashing.has(e)) });
  }
  return conflicts.sort((a, b) => a.date.localeCompare(b.date) || a.crew.localeCompare(b.crew));
}
