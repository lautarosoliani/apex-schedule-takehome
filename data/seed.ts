// Sample schedule data for the demo app. All of it is fictional.

import { addDays, isoOf } from "../lib/dates";

export type DayISO = string; // "YYYY-MM-DD"

export interface Job {
  id: string;
  name: string;
  address: string;
}

export interface SEvent {
  id: string;
  jobId: string;
  jobName: string;
  title: string;
  crew: string;
  date: DayISO;
  /** Local wall-clock window; present on timed events only. */
  time?: { start: string; end: string };
  kind: "work" | "inspection" | "delivery" | "walkthrough";
}

export interface Milestone {
  id: string;
  jobId: string;
  jobName: string;
  title: string;
  due: DayISO;
  done: boolean;
  prereqId?: string;
}

export interface Seed {
  jobs: Job[];
  events: SEvent[];
  milestones: Milestone[];
}

const JOBS: Job[] = [
  { id: "J-701", name: "218 Larkspur Ave", address: "218 Larkspur Ave, Queens" },
  { id: "J-702", name: "77 Dockside Row", address: "77 Dockside Row, Brooklyn" },
  { id: "J-703", name: "Halstead Mercantile", address: "140 Halstead Ave, Queens" },
];

const CREWS = [
  "Delgado Demo Co.",
  "Brickworks Co.",
  "Bright Electric",
  "Hudson Plumbing",
  "Five Star Drywall",
];

const TITLES: Record<string, string[]> = {
  "Delgado Demo Co.": ["Interior demo — floor 2", "Demo haul-out", "Partition demo, east wing"],
  "Brickworks Co.": ["Facade pointing — south face", "Lintel replacement", "Brick infill, parapet"],
  "Bright Electric": ["Rough-in — 3rd floor circuits", "Panel terminations", "Fixture rough — level 1"],
  "Hudson Plumbing": ["Riser rough-in", "Stack test", "Fixture setting — wet walls"],
  "Five Star Drywall": ["Board and tape — level 2", "Taping, second coat", "Ceiling board — core"],
};

function jobForCrew(crew: string): Job {
  switch (crew) {
    case "Delgado Demo Co.":
    case "Bright Electric":
      return JOBS[0];
    case "Brickworks Co.":
      return JOBS[1];
    default:
      return JOBS[2];
  }
}

export function makeSeed(today: Date): Seed {
  const events: SEvent[] = [];
  let n = 0;

  let conflictAdded = false;
  for (let off = 0; off <= 20; off++) {
    const d = addDays(today, off);
    const iso = isoOf(d);
    const dow = d.getDay();

    if (dow === 0 || dow === 6) {
      events.push({
        id: `E-${n++}`,
        jobId: "J-701",
        jobName: JOBS[0].name,
        title: "Weekend patrol — site check",
        crew: "On-call crew",
        date: iso,
        kind: "work",
      });
      continue;
    }

    const c1 = CREWS[(off * 2) % CREWS.length];
    const c2 = CREWS[(off * 2 + 3) % CREWS.length];
    for (const crew of [c1, c2]) {
      const job = jobForCrew(crew);
      const pool = TITLES[crew];
      const title = pool[Math.floor(off / 7) % pool.length];
      events.push({
        id: `E-${n++}`,
        jobId: job.id,
        jobName: job.name,
        title,
        crew,
        date: iso,
        kind: "work",
      });
    }

    if (!conflictAdded && off >= 8) {
      conflictAdded = true;
      events.push({
        id: `E-${n++}`,
        jobId: "J-702",
        jobName: JOBS[1].name,
        title: "Walkthrough — owner's rep",
        crew: c2,
        date: iso,
        time: { start: "16:30", end: "17:30" },
        kind: "walkthrough",
      });
    }
  }

  events.push({
    id: "E-703-pour",
    jobId: "J-703",
    jobName: JOBS[2].name,
    title: "Emergency slab pour — owner directed",
    crew: "On-call crew",
    date: "2027-03-14",
    time: { start: "01:00", end: "04:00" },
    kind: "work",
  });

  const milestones: Milestone[] = [
    {
      id: "MS-703-01",
      jobId: "J-703",
      jobName: JOBS[2].name,
      title: "Owner walkthrough — punch prep",
      due: "2027-01-15",
      done: false,
    },
    {
      id: "MS-703-02",
      jobId: "J-703",
      jobName: JOBS[2].name,
      title: "MEP rough-in complete",
      due: "2027-02-12",
      done: false,
    },
    {
      id: "MS-703-03",
      jobId: "J-703",
      jobName: JOBS[2].name,
      title: "Frame inspection — DOB",
      due: "2027-03-15",
      done: false,
      prereqId: "MS-703-02",
    },
    {
      id: "MS-703-04",
      jobId: "J-703",
      jobName: JOBS[2].name,
      title: "Substantial completion",
      due: "2027-03-31",
      done: false,
      prereqId: "MS-703-03",
    },
    {
      id: "MS-701-01",
      jobId: "J-701",
      jobName: JOBS[0].name,
      title: "Sign-off walkthrough",
      due: isoOf(addDays(today, 35)),
      done: false,
    },
  ];

  return { jobs: JOBS, events, milestones };
}
