// Date helpers for the schedule.
//
// Pure calendar dates ("2027-03-15") are plain strings. Display helpers slice
// the string instead of going through Date, so a date can never shift by a
// timezone. Only true instants (timed events) use Date.

export type DayISO = string; // "YYYY-MM-DD"

export function isoOf(d: Date): DayISO {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

/** Monday-start week: the schedule week runs Monday through Sunday. */
export function startOfWeek(d: Date): Date {
  const c = new Date(d);
  const daysSinceMonday = (c.getDay() + 6) % 7;
  c.setDate(c.getDate() - daysSinceMonday);
  c.setHours(0, 0, 0, 0);
  return c;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "2027-03-15" -> "Mon 15 Mar" (string math; no timezone involved). */
export function fmtDay(iso: DayISO): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DOW[dow]} ${d} ${MONTHS[m - 1]}`;
}

/** Whole calendar days from one date to another; negative when `to` is earlier. */
export function daysBetween(from: DayISO, to: DayISO): number {
  // Date-only strings parse as UTC, so daylight saving can't add or drop a day.
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

/** Distance from today to a due date: "Today", "in 21 days", "3 days overdue". */
export function fmtDue(due: DayISO, today: DayISO): string {
  const days = daysBetween(today, due);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `in ${days} days`;
  return days === -1 ? "1 day overdue" : `${-days} days overdue`;
}

/** "01:00" -> "1:00 AM", for timed event chips. */
export function fmtTime(hhmm: string): string {
  const [h, min] = hhmm.split(":").map(Number);
  const ampm = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return min === 0 ? `${hr} ${ampm}` : `${hr}:${String(min).padStart(2, "0")} ${ampm}`;
}
