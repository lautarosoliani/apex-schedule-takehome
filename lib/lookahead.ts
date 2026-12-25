// Selection rules for the three-week lookahead.

import { addDays, DayISO, isoOf, startOfWeek } from "./dates";

export const MILESTONE_WINDOW_DAYS = 90;
export const WORK_WINDOW_DAYS = 21;

/**
 * Unfinished milestones due within the next 90 days (inclusive), soonest first.
 * Overdue ones are kept and flagged; being the oldest, they sort to the top.
 */
export function upcomingMilestones<T extends { due: string; done: boolean }>(
  milestones: T[],
  today: Date,
): (T & { overdue: boolean })[] {
  const todayISO = isoOf(today);
  const lastDay = isoOf(addDays(today, MILESTONE_WINDOW_DAYS));

  return milestones
    .filter((m) => !m.done && m.due <= lastDay)
    .map((m) => ({ ...m, overdue: m.due < todayISO }))
    .sort((a, b) => a.due.localeCompare(b.due));
}

export interface WorkDay<T> {
  date: DayISO;
  isToday: boolean;
  events: T[];
}

export interface WorkWeek<T> {
  /** The Monday the week starts on, even when that is before today. */
  start: DayISO;
  days: WorkDay<T>[];
}

/**
 * The next 21 days of work, today included, grouped by Monday-start week and day.
 * Days without work are left out, except today, which is always present.
 * Within a day, untimed events come first, then timed ones by start (as in Week).
 */
export function upcomingWork<T extends { date: string; time?: { start: string } }>(
  events: T[],
  today: Date,
): WorkWeek<T>[] {
  const weeks: WorkWeek<T>[] = [];

  for (let offset = 0; offset < WORK_WINDOW_DAYS; offset++) {
    const day = addDays(today, offset);
    const date = isoOf(day);
    const isToday = offset === 0;
    const dayEvents = events
      .filter((e) => e.date === date)
      .sort((a, b) => (a.time?.start ?? "").localeCompare(b.time?.start ?? ""));
    if (dayEvents.length === 0 && !isToday) continue;

    const start = isoOf(startOfWeek(day));
    let week = weeks.at(-1);
    if (week?.start !== start) {
      week = { start, days: [] };
      weeks.push(week);
    }
    week.days.push({ date, isToday, events: dayEvents });
  }
  return weeks;
}
