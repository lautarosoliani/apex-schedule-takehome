// Bucketing for the List view: This week / Next week / Later.

export interface Bucket<T> {
  label: string;
  items: T[];
}

export function getCalendarWeekStart(today: Date): Date {
  const c = new Date(today);
  c.setDate(c.getDate() - c.getDay()); // week starts Sunday
  c.setHours(0, 0, 0, 0);
  return c;
}

export function groupByWeek<T extends { date: string }>(items: T[], today: Date): Bucket<T>[] {
  const thisWeekStart = getCalendarWeekStart(today);
  const nextWeekStart = new Date(thisWeekStart);
  nextWeekStart.setDate(nextWeekStart.getDate() + 7);

  const buckets: Bucket<T>[] = [
    { label: "This week", items: [] },
    { label: "Next week", items: [] },
    { label: "Later", items: [] },
  ];

  for (const item of items) {
    // date-only strings with a time component parse as local midnight
    const d = new Date(`${item.date}T00:00:00`);
    if (d >= nextWeekStart) buckets[2].items.push(item);
    else if (d >= thisWeekStart) buckets[0].items.push(item);
    else buckets[2].items.push(item);
  }
  return buckets;
}
