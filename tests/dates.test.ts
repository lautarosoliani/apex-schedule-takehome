import { describe, expect, it } from "vitest";
import { daysBetween, fmtDue } from "../lib/dates";

describe("daysBetween", () => {
  it("counts calendar days across the year change and daylight saving", () => {
    expect(daysBetween("2026-12-25", "2027-01-15")).toBe(21);
    // US clocks change on 14 Mar 2027
    expect(daysBetween("2027-03-13", "2027-03-15")).toBe(2);
    expect(daysBetween("2026-12-25", "2026-12-22")).toBe(-3);
  });
});

describe("fmtDue", () => {
  it.each([
    ["2026-12-22", "3 days overdue"],
    ["2026-12-24", "1 day overdue"],
    ["2026-12-25", "Today"],
    ["2026-12-26", "Tomorrow"],
    ["2027-01-15", "in 21 days"],
  ])("%s -> %s", (due, label) => {
    expect(fmtDue(due, "2026-12-25")).toBe(label);
  });
});
