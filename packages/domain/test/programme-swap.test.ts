import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import type { NeedsProfile } from "../src/entities/needs-profile.js";
import { checkProgramme } from "../src/engine/programme-checker.js";
import { generateProgramme } from "../src/engine/programme-generator.js";
import { getSwapCandidates, swapProgrammeSlot } from "../src/engine/programme-swap.js";

/** Maeve's own profile (needs-profile.test.ts's fixture, repeated so this file reads standalone). */
const maeveProfile: NeedsProfile = {
  goal: "strength",
  emphasis: "pull_up",
  trainingDuration: "over_a_year",
  trainingKind: "free_weights",
  techniqueConfidence: "confident",
  daysPerWeek: 3,
  preferredDays: [1, 3, 5],
  sessionMinutes: 60,
  equipment: ["barbell", "rack", "dumbbells", "bench", "cable", "machine", "pull_up_bar"],
  heaviestDumbbellKg: 20,
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: ["squats"],
  source: "form",
};

const constraints = { equipment: maeveProfile.equipment, limitations: maeveProfile.limitations, avoidExerciseIds: maeveProfile.avoidExerciseIds };

describe("getSwapCandidates", () => {
  const programme = generateProgramme(maeveProfile, EXERCISES);
  const session = programme.sessions[0]!;
  const slot = session.slots[0]!;

  it("offers only eligible alternatives, never the exercise itself", () => {
    const candidates = getSwapCandidates(programme, session.id, slot.exerciseId, EXERCISES, constraints);
    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates.every((candidate) => candidate.id !== slot.exerciseId)).toBe(true);
    expect(candidates.every((candidate) => candidate.active)).toBe(true);
  });

  it("never offers an exercise already used elsewhere in the same session", () => {
    const candidates = getSwapCandidates(programme, session.id, slot.exerciseId, EXERCISES, constraints);
    const otherIds = new Set(session.slots.map((s) => s.exerciseId).filter((id) => id !== slot.exerciseId));
    expect(candidates.some((candidate) => otherIds.has(candidate.id))).toBe(false);
  });

  it("respects equipment constraints — a dumbbells-only profile never offers a barbell alternative", () => {
    const squatSlot = session.slots.find((s) => EXERCISES.find((e) => e.id === s.exerciseId)?.movementPattern === "squat");
    expect(squatSlot).toBeDefined();
    const candidates = getSwapCandidates(programme, session.id, squatSlot!.exerciseId, EXERCISES, { equipment: ["dumbbells", "bench"] });
    expect(candidates.every((candidate) => candidate.equipmentNeeded.every((item) => item === "dumbbells" || item === "bench"))).toBe(true);
  });

  it("returns nothing for an exercise that isn't in that session", () => {
    expect(getSwapCandidates(programme, session.id, "not-a-real-exercise", EXERCISES, constraints)).toEqual([]);
  });
});

describe("swapProgrammeSlot", () => {
  const programme = generateProgramme(maeveProfile, EXERCISES);
  const session = programme.sessions[0]!;
  const slot = session.slots[0]!;
  const candidate = getSwapCandidates(programme, session.id, slot.exerciseId, EXERCISES, constraints)[0]!;

  it("swaps the slot's exercise, keeping the set count", () => {
    const result = swapProgrammeSlot(programme, session.id, slot.exerciseId, candidate.id, EXERCISES, constraints);
    expect(result.ok).toBe(true);
    const newSession = result.programme.sessions.find((s) => s.id === session.id)!;
    const newSlot = newSession.slots.find((s) => s.exerciseId === candidate.id);
    expect(newSlot).toBeDefined();
    expect(newSlot!.sets).toBe(slot.sets);
  });

  it("leaves every other session and slot untouched", () => {
    const result = swapProgrammeSlot(programme, session.id, slot.exerciseId, candidate.id, EXERCISES, constraints);
    const otherSessions = result.programme.sessions.filter((s) => s.id !== session.id);
    expect(otherSessions).toEqual(programme.sessions.filter((s) => s.id !== session.id));
  });

  it("still passes the rule checker after the swap", () => {
    const result = swapProgrammeSlot(programme, session.id, slot.exerciseId, candidate.id, EXERCISES, constraints);
    const check = checkProgramme(result.programme, EXERCISES, constraints);
    expect(check.violations).toEqual([]);
  });

  it("refuses a swap to an exercise that isn't a valid candidate", () => {
    const result = swapProgrammeSlot(programme, session.id, slot.exerciseId, "not-a-real-exercise", EXERCISES, constraints);
    expect(result.ok).toBe(false);
    expect(result.programme).toEqual(programme);
  });

  it("refuses a swap for a slot that isn't in the given session", () => {
    const otherSession = programme.sessions.find((s) => s.id !== session.id)!;
    const result = swapProgrammeSlot(programme, otherSession.id, slot.exerciseId, candidate.id, EXERCISES, constraints);
    expect(result.ok).toBe(false);
  });

  it("drops the old rep range when swapping to a timed alternative in the same swap group", () => {
    // "squats" (reps) and "bodyweight-squat-pulses" (timed) share swapGroup "squat".
    const repsProgramme = {
      ...programme,
      sessions: [{ id: "day-1", dayLabel: "Day 1", focus: "Squat", slots: [{ exerciseId: "squats", sets: 3, reps: { min: 5, max: 5 } }] }],
    };
    const result = swapProgrammeSlot(repsProgramme, "day-1", "squats", "bodyweight-squat-pulses", EXERCISES, {});
    expect(result.ok).toBe(true);
    const newSlot = result.programme.sessions[0]!.slots[0]!;
    expect(newSlot.seconds).toEqual({ min: 20, max: 30 });
    expect(newSlot.reps).toBeUndefined();
  });

  it("only replaces one slot even if the same exercise id somehow appears twice in a session", () => {
    const duplicateProgramme = {
      ...programme,
      sessions: [
        {
          id: "day-1",
          dayLabel: "Day 1",
          focus: "Squat",
          slots: [
            { exerciseId: "squats", sets: 3, reps: { min: 5, max: 5 } },
            { exerciseId: "flat-bench-press", sets: 3, reps: { min: 5, max: 5 } },
            { exerciseId: "squats", sets: 3, reps: { min: 5, max: 5 } },
          ],
        },
      ],
    };
    const result = swapProgrammeSlot(duplicateProgramme, "day-1", "squats", "bodyweight-squat-pulses", EXERCISES, {});
    expect(result.ok).toBe(true);
    const ids = result.programme.sessions[0]!.slots.map((slot) => slot.exerciseId);
    expect(ids).toEqual(["bodyweight-squat-pulses", "flat-bench-press", "squats"]);
  });
});
