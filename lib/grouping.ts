// Bucketing for the List view: This week / Next week / Later.

import { addDays, isoOf, startOfWeek } from "./dates";

export interface Bucket<T> {
  label: string;
  items: T[];
}

/** Groups items by schedule week (Monday start). Items from past weeks are left out. */
export function groupByWeek<T extends { date: string }>(items: T[], today: Date): Bucket<T>[] {
  const weekStart = startOfWeek(today);
  const thisWeek = isoOf(weekStart);
  const nextWeek = isoOf(addDays(weekStart, 7));
  const later = isoOf(addDays(weekStart, 14));

  // "YYYY-MM-DD" strings sort chronologically, so plain comparison is enough.
  const between = (from: string, to: string) =>
    items.filter((item) => item.date >= from && item.date < to);

  return [
    { label: "This week", items: between(thisWeek, nextWeek) },
    { label: "Next week", items: between(nextWeek, later) },
    { label: "Later", items: items.filter((item) => item.date >= later) },
  ];
}
