/**
 * Fake data for the Home prototype (prototypes branch, /lab only — no
 * database or AI calls, see LAB_NOTES.md). One situation at a time, fed to
 * whichever version (A/B/C) is selected, so every version reacts to the
 * same starting point.
 */

export const SITUATIONS = [
  "new",
  "setup_paused",
  "checkin_due",
  "workout_ready",
  "rest_day",
  "workout_done",
  "returning_after_gap",
] as const;

export type Situation = (typeof SITUATIONS)[number];

export const SITUATION_LABELS: Record<Situation, string> = {
  new: "Brand new",
  setup_paused: "Setup paused",
  checkin_due: "Check-in due",
  workout_ready: "Workout ready",
  rest_day: "Rest day",
  workout_done: "Workout done",
  returning_after_gap: "Back after two weeks away",
};

export interface CheckInAnswers {
  sleep: "well" | "okay" | "poorly";
  energy: "high" | "medium" | "low";
  soreness: "none" | "some" | "a lot";
  pain: boolean;
}

export interface HistoryNode {
  id: string;
  label: string;
  state: "done" | "today" | "upcoming" | "gap";
  /** Marks the node whose workout finished today (version C gives it a check, not just a plain dot). */
  completedToday?: boolean;
}

export interface FakeHomeData {
  situation: Situation;
  programmeName: string;
  session: { dayLabel: string; focus: string; exerciseCount: number; setCount: number };
  setupProgress: { number: number; of: number } | "nearly_done" | null;
  checkInAnswers: CheckInAnswers | null;
  history: HistoryNode[];
}

const BASE_SESSION = { dayLabel: "Wednesday", focus: "Full Body B", exerciseCount: 5, setCount: 18 };

const RECENT_HISTORY: HistoryNode[] = [
  { id: "mon", label: "Mon", state: "done" },
  { id: "tue", label: "Tue", state: "done" },
  { id: "wed", label: "Wed", state: "done" },
];

export function buildFakeHomeData(situation: Situation): FakeHomeData {
  const base: FakeHomeData = {
    situation,
    programmeName: "Full Body Strength",
    session: BASE_SESSION,
    setupProgress: null,
    checkInAnswers: null,
    history: [...RECENT_HISTORY, { id: "today", label: "Today", state: "today" }],
  };

  switch (situation) {
    case "new":
      return { ...base, history: [{ id: "today", label: "Today", state: "today" }] };
    case "setup_paused":
      return { ...base, setupProgress: { number: 4, of: 9 }, history: [{ id: "today", label: "Today", state: "today" }] };
    case "checkin_due":
      return { ...base };
    case "workout_ready":
      return { ...base, checkInAnswers: { sleep: "okay", energy: "medium", soreness: "some", pain: false } };
    case "rest_day":
      return {
        ...base,
        session: { dayLabel: "Wednesday", focus: "Rest day", exerciseCount: 0, setCount: 0 },
        checkInAnswers: { sleep: "well", energy: "high", soreness: "none", pain: false },
        history: [...RECENT_HISTORY, { id: "today", label: "Today · rest", state: "today" }],
      };
    case "workout_done":
      return {
        ...base,
        checkInAnswers: { sleep: "well", energy: "high", soreness: "some", pain: false },
        history: [
          ...RECENT_HISTORY,
          { id: "today", label: "Today", state: "done", completedToday: true },
          { id: "fri", label: "Fri", state: "upcoming" },
        ],
      };
    case "returning_after_gap":
      return {
        ...base,
        history: [
          { id: "two-weeks-ago", label: "2 wks ago", state: "done" },
          { id: "gap", label: "", state: "gap" },
          { id: "today", label: "Today", state: "today" },
        ],
      };
  }
}

export const CHECK_IN_COPY: Record<keyof CheckInAnswers, Record<string, string>> = {
  sleep: { well: "Slept well", okay: "Slept okay", poorly: "Slept poorly" },
  energy: { high: "Good energy", medium: "Medium energy", low: "Low energy" },
  soreness: { none: "No soreness", some: "A little sore", "a lot": "Pretty sore" },
  pain: { true: "Some pain today", false: "No pain today" },
};

export function summariseCheckIn(answers: CheckInAnswers): string {
  const parts = [CHECK_IN_COPY.sleep[answers.sleep], CHECK_IN_COPY.energy[answers.energy], CHECK_IN_COPY.soreness[answers.soreness]];
  if (answers.pain) parts.push(CHECK_IN_COPY.pain.true);
  return parts.join(" · ");
}
