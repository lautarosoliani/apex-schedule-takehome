import { describe, expect, it } from "vitest";
import { makeSeed } from "../data/seed";
import { addDays, isoOf } from "../lib/dates";

const at = (iso: string) => new Date(`${iso}T00:00:00`);

describe("seed", () => {
  it("moves with today", () => {
    const t1 = at("2026-12-22");
    const t2 = at("2027-03-08");
    const s1 = makeSeed(t1);
    const s2 = makeSeed(t2);

    const dates1 = new Set(s1.events.map((e) => e.date));
    const dates2 = new Set(s2.events.map((e) => e.date));

    expect(dates1.has(isoOf(addDays(t1, 5)))).toBe(true);
    expect(dates2.has(isoOf(addDays(t2, 5)))).toBe(true);
    expect(dates1.has(isoOf(addDays(t2, 5)))).toBe(false);
  });

  it("keeps owner milestones on their fixed dates", () => {
    const s = makeSeed(at("2026-12-22"));
    const frame = s.milestones.find((m) => m.id === "MS-703-03");
    expect(frame?.due).toBe("2027-03-15");
  });
});
