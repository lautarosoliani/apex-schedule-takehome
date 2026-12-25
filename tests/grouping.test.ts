import { describe, expect, it } from "vitest";
import { groupByWeek } from "../lib/grouping";

const at = (iso: string) => new Date(`${iso}T15:00:00`);

/** Label of the bucket a single event lands in. */
const bucketOf = (date: string, today: string) =>
  groupByWeek([{ date }], at(today)).find((b) => b.items.length > 0)?.label;

// Calendar used below: Mon 21 Dec 2026 – Sun 27 Dec is one schedule week,
// Mon 28 Dec – Sun 3 Jan 2027 the next.
describe("groupByWeek", () => {
  it.each([
    ["Friday", "2026-12-25"],
    ["Saturday", "2026-12-26"],
    ["Sunday", "2026-12-27"],
  ])("on %s, keeps the whole weekend in this week", (_, today) => {
    expect(bucketOf("2026-12-26", today)).toBe("This week");
    expect(bucketOf("2026-12-27", today)).toBe("This week");
  });

  it("on Sunday, puts the following Monday in next week", () => {
    expect(bucketOf("2026-12-28", "2026-12-27")).toBe("Next week");
  });

  it("on Monday, starts a new week that ends on Sunday", () => {
    expect(bucketOf("2026-12-28", "2026-12-28")).toBe("This week");
    expect(bucketOf("2027-01-03", "2026-12-28")).toBe("This week");
    expect(bucketOf("2027-01-04", "2026-12-28")).toBe("Next week");
  });

  it("runs next week from Monday through Sunday, then later", () => {
    expect(bucketOf("2026-12-28", "2026-12-25")).toBe("Next week");
    expect(bucketOf("2027-01-03", "2026-12-25")).toBe("Next week");
    expect(bucketOf("2027-01-04", "2026-12-25")).toBe("Later");
  });

  it("keeps earlier days of this week but leaves out past weeks", () => {
    expect(bucketOf("2026-12-21", "2026-12-25")).toBe("This week");
    expect(bucketOf("2026-12-20", "2026-12-25")).toBeUndefined();
  });
});
