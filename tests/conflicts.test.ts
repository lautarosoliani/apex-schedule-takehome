import { describe, expect, it } from "vitest";
import { makeSeed } from "../data/seed";
import { findCrewConflicts } from "../lib/conflicts";

const booking = (jobId: string, window?: string, crew = "Hudson", date = "2027-01-04") => {
  const [start, end] = window?.split("-") ?? [];
  return { jobId, crew, date, time: window ? { start, end } : undefined };
};
const levels = (...events: ReturnType<typeof booking>[]) =>
  findCrewConflicts(events).map((c) => c.level);

describe("findCrewConflicts", () => {
  it("flags overlapping windows at different jobs", () => {
    expect(levels(booking("A", "08:00-12:00"), booking("B", "11:00-13:00"))).toEqual(["overlap"]);
    expect(levels(booking("A", "08:00-17:00"), booking("B", "10:00-11:00"))).toEqual(["overlap"]);
  });

  it("flags same-day when either event has no window", () => {
    expect(levels(booking("A"), booking("B", "16:30-17:30"))).toEqual(["same-day"]);
    expect(levels(booking("A"), booking("B"))).toEqual(["same-day"]);
  });

  it("ignores windows that don't overlap, including back-to-back", () => {
    expect(levels(booking("A", "08:00-10:00"), booking("B", "13:00-15:00"))).toEqual([]);
    expect(levels(booking("A", "08:00-10:00"), booking("B", "10:00-12:00"))).toEqual([]);
  });

  it("ignores the same job, other crews and other days", () => {
    expect(levels(booking("A"), booking("A"))).toEqual([]);
    expect(levels(booking("A"), booking("B", undefined, "Delgado"))).toEqual([]);
    expect(levels(booking("A"), booking("B", undefined, "Hudson", "2027-01-05"))).toEqual([]);
  });

  it("reports one conflict per crew and day, with the worst level and only clashing events", () => {
    const a = booking("A", "08:00-12:00");
    const b = booking("B", "11:00-13:00");
    const apart = booking("C", "15:00-16:00");
    expect(findCrewConflicts([a, b, apart])).toEqual([
      { date: "2027-01-04", crew: "Hudson", level: "overlap", events: [a, b] },
    ]);
    expect(levels(a, b, booking("D"))).toEqual(["overlap"]);
  });

  it("sorts by date, then crew", () => {
    const pair = (crew: string, date: string) => [
      booking("A", undefined, crew, date),
      booking("B", undefined, crew, date),
    ];
    const found = findCrewConflicts([
      ...pair("Hudson", "2027-01-05"),
      ...pair("Hudson", "2027-01-04"),
      ...pair("Delgado", "2027-01-05"),
    ]);
    expect(found.map((c) => `${c.date} ${c.crew}`)).toEqual([
      "2027-01-04 Hudson",
      "2027-01-05 Delgado",
      "2027-01-05 Hudson",
    ]);
  });

  it("finds the double booking in the sample data", () => {
    const found = findCrewConflicts(makeSeed(new Date("2026-12-25T15:00:00")).events);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      date: "2027-01-04",
      crew: "Hudson Plumbing",
      level: "same-day",
      events: [{ jobName: "Halstead Mercantile" }, { jobName: "77 Dockside Row" }],
    });
  });
});
