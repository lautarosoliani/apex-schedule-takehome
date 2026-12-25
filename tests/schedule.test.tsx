// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SchedulePage from "../app/schedule/page";
import { Lookahead } from "../components/Lookahead";
import { Milestone, SEvent } from "../data/seed";

const TODAY = new Date("2026-12-25T15:00:00"); // a Friday, as in Sam's report

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: TODAY });
  window.scrollTo = vi.fn(); // jsdom doesn't implement it
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const openTab = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
/** The block (card, list group, day) that a heading belongs to. */
const blockOf = (heading: string) =>
  within(screen.getByRole("heading", { name: heading }).parentElement!);

const event = (over: Partial<SEvent>): SEvent => ({
  id: "E-1",
  jobId: "J-1",
  jobName: "Job One",
  title: "Pour slab",
  crew: "Crew A",
  date: "2026-12-26",
  kind: "work",
  ...over,
});
const milestone = (over: Partial<Milestone>): Milestone => ({
  id: "M-1",
  jobId: "J-1",
  jobName: "Job One",
  title: "Inspection",
  due: "2027-01-15",
  done: false,
  ...over,
});

describe("Schedule page", () => {
  it("opens on Lookahead and switches views, back at the top", () => {
    render(<SchedulePage />);
    expect(screen.getByRole("heading", { name: "Milestones" })).toBeTruthy();

    openTab("Week");
    expect(screen.queryByRole("heading", { name: "Milestones" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Week of Mon 21 Dec" })).toBeTruthy();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("flags the double-booked crew and links to the day", () => {
    const { container } = render(<SchedulePage />);
    expect(screen.getByText("1 possible crew conflict")).toBeTruthy();
    expect(screen.getAllByText(/^Also at/).map((c) => c.textContent)).toEqual([
      "Also at 77 Dockside Row",
      "Also at Halstead Mercantile",
    ]);

    const href = screen.getByRole("link", { name: "Hudson Plumbing, Mon 4 Jan" }).getAttribute("href");
    expect(container.querySelector(href!)?.textContent).toContain("Mon 4 Jan");
  });

  it("List keeps Sunday in this week and Monday in the next", () => {
    render(<SchedulePage />);
    openTab("List");
    expect(blockOf("This week").getByText("Sun 27 Dec")).toBeTruthy();
    expect(blockOf("Next week").getAllByText("Mon 28 Dec")).toHaveLength(2);
    expect(blockOf("Later").queryByText("Sun 27 Dec")).toBeNull();
  });

  it("Month lists the work of the day you pick", () => {
    render(<SchedulePage />);
    openTab("Month");
    expect(blockOf("Fri 25 Dec · Today").getByText("Delgado Demo Co.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Mon 4 Jan, 3 scheduled" }));
    expect(blockOf("Mon 4 Jan").getByText("4:30 PM–5:30 PM")).toBeTruthy();
  });
});

describe("Lookahead", () => {
  it("lists milestones soonest first, with overdue ones as warnings", () => {
    render(
      <Lookahead
        today={TODAY}
        events={[]}
        milestones={[
          milestone({ id: "a", title: "Later one" }),
          milestone({ id: "b", title: "Late one", due: "2026-12-22" }),
          milestone({ id: "c", title: "Finished one", done: true }),
        ]}
      />,
    );
    expect(screen.getAllByText(/ one$/).map((m) => m.textContent)).toEqual(["Late one", "Later one"]);
    expect(screen.getByText("3 days overdue").className).toContain("warn");
    expect(screen.getByText("in 21 days").className).not.toContain("warn");
  });

  it("says so when there are no milestones", () => {
    render(<Lookahead today={TODAY} events={[]} milestones={[]} />);
    expect(screen.getByText("No milestones due in the next 90 days.")).toBeTruthy();
  });

  it("marks today once, even with nothing scheduled", () => {
    render(<Lookahead today={TODAY} events={[event({})]} milestones={[]} />);
    const today = screen.getByText("Today").closest<HTMLElement>(".day")!;
    expect(within(today).getByText("Fri 25 Dec")).toBeTruthy();
    expect(within(today).getByText("Nothing scheduled.")).toBeTruthy();
  });

  it("shows what, which job, which crew, which day and the hours", () => {
    render(
      <Lookahead
        today={TODAY}
        events={[event({ time: { start: "07:30", end: "12:00" } })]}
        milestones={[]}
      />,
    );
    const day = within(screen.getByText("Sat 26 Dec").closest<HTMLElement>(".day")!);
    for (const text of ["Pour slab", "Job One", "Crew A", "7:30 AM–12 PM"]) {
      expect(day.getByText(text)).toBeTruthy();
    }
  });
});
