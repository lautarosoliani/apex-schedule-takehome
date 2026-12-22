import { describe, expect, it } from "vitest";
import { startOfWeek, isoOf } from "../lib/dates";

describe("startOfWeek", () => {
  it("returns the Monday of the week", () => {
    // Wed 23 Dec 2026 -> Mon 21 Dec 2026
    expect(isoOf(startOfWeek(new Date("2026-12-23T00:00:00")))).toBe("2026-12-21");
    // Sun 27 Dec 2026 -> Mon 21 Dec 2026
    expect(isoOf(startOfWeek(new Date("2026-12-27T00:00:00")))).toBe("2026-12-21");
    // Mon 28 Dec 2026 -> itself
    expect(isoOf(startOfWeek(new Date("2026-12-28T00:00:00")))).toBe("2026-12-28");
  });
});
