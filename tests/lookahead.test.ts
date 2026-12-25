import { describe, expect, it } from "vitest";
import { upcomingMilestones, upcomingWork } from "../lib/lookahead";

const today = new Date("2026-12-25T15:00:00");
const milestone = (due: string, done = false) => ({ due, done });

describe("upcomingMilestones", () => {
  it("sorts soonest first, across the year change", () => {
    const result = upcomingMilestones(
      [milestone("2027-02-12"), milestone("2026-12-30"), milestone("2027-01-15")],
      today,
    );
    expect(result.map((m) => m.due)).toEqual(["2026-12-30", "2027-01-15", "2027-02-12"]);
  });

  it("includes day 90 and excludes day 91", () => {
    const result = upcomingMilestones([milestone("2027-03-25"), milestone("2027-03-26")], today);
    expect(result.map((m) => m.due)).toEqual(["2027-03-25"]);
  });

  it("leaves out finished milestones, even overdue ones", () => {
    expect(
      upcomingMilestones([milestone("2027-01-15", true), milestone("2026-12-01", true)], today),
    ).toEqual([]);
  });

  it("puts overdue milestones first and flags them; due today is not overdue", () => {
    const result = upcomingMilestones(
      [milestone("2027-01-15"), milestone("2026-12-25"), milestone("2026-12-24")],
      today,
    );
    expect(result.map((m) => [m.due, m.overdue])).toEqual([
      ["2026-12-24", true],
      ["2026-12-25", false],
      ["2027-01-15", false],
    ]);
  });

  it("returns an empty list when there are none", () => {
    expect(upcomingMilestones([], today)).toEqual([]);
  });
});

describe("upcomingWork", () => {
  const event = (date: string, start?: string) => ({ date, time: start ? { start } : undefined });
  const datesOf = (weeks: ReturnType<typeof upcomingWork>) =>
    weeks.flatMap((w) => w.days.map((d) => d.date));

  it("covers 21 days counting today: no past days, no day 22", () => {
    const weeks = upcomingWork(
      [event("2026-12-24"), event("2026-12-25"), event("2027-01-14"), event("2027-01-15")],
      today,
    );
    expect(datesOf(weeks)).toEqual(["2026-12-25", "2027-01-14"]);
  });

  it("groups by Monday-start week, across the year change", () => {
    const weeks = upcomingWork(
      [event("2027-01-04"), event("2027-01-03"), event("2026-12-28"), event("2026-12-27")],
      today,
    );
    expect(weeks.map((w) => [w.start, w.days.map((d) => d.date)])).toEqual([
      ["2026-12-21", ["2026-12-25", "2026-12-27"]],
      ["2026-12-28", ["2026-12-28", "2027-01-03"]],
      ["2027-01-04", ["2027-01-04"]],
    ]);
  });

  it("always includes today, even with nothing scheduled", () => {
    expect(upcomingWork([], today)).toEqual([
      { start: "2026-12-21", days: [{ date: "2026-12-25", isToday: true, events: [] }] },
    ]);
  });

  it("flags only today", () => {
    const days = upcomingWork([event("2026-12-25"), event("2026-12-26")], today)[0].days;
    expect(days.map((d) => d.isToday)).toEqual([true, false]);
  });

  it("orders a day with untimed events first, then by start time", () => {
    const [week] = upcomingWork(
      [event("2026-12-25", "16:30"), event("2026-12-25", "07:00"), event("2026-12-25")],
      today,
    );
    expect(week.days[0].events.map((e) => e.time?.start)).toEqual([undefined, "07:00", "16:30"]);
  });
});
