import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { EXERCISE_PROFILES } from "../src/data/exercise-profiles.js";
import type { Exercise } from "../src/entities/exercise.js";
import type { PresetSession } from "../src/entities/preset-programme.js";
import { applyPainSwaps, offersLightDay, painReportedRepeatedly, painSwapsForSession } from "../src/engine/checkin-adaptation.js";

function makeExercise(overrides: Partial<Exercise> & Pick<Exercise, "id" | "movementPattern" | "exerciseClass">): Exercise {
  return {
    ...EXERCISE_PROFILES.plank,
    id: overrides.id,
    name: overrides.id,
    programmeGroup: "core",
    primaryMuscles: ["abdominals"],
    secondaryMuscles: [],
    movementPatterns: [overrides.movementPattern],
    exerciseType: "core",
    equipment: "bodyweight",
    location: "floor",
    active: true,
    prescribedDuration: 30,
    equipmentNeeded: [],
    jointStressTags: [],
    loadDirection: "add_load",
    lightAlternativeIds: [],
    ...overrides,
  };
}

const session: PresetSession = {
  id: "monday",
  dayLabel: "Monday",
  focus: "Squat and push",
  slots: [
    { exerciseId: "front-squat", sets: 3, reps: { min: 6, max: 10 } },
    { exerciseId: "flat-bench-press", sets: 3, reps: { min: 6, max: 10 } },
  ],
};

describe("offersLightDay", () => {
  it("offers a light day on poor sleep, low energy or very sore — never on its own", () => {
    expect(offersLightDay({ sleep: "poor", energy: "ok", soreness: "none" })).toBe(true);
    expect(offersLightDay({ sleep: "ok", energy: "low", soreness: "none" })).toBe(true);
    expect(offersLightDay({ sleep: "ok", energy: "ok", soreness: "very" })).toBe(true);
    expect(offersLightDay({ sleep: "ok", energy: "ok", soreness: "none" })).toBe(false);
  });
});

describe("painSwapsForSession", () => {
  it("does nothing when no pain was reported", () => {
    expect(painSwapsForSession(session, [], EXERCISES)).toEqual([]);
  });

  it("swaps a slot that stresses a reported region, to an alternative that doesn't", () => {
    const swaps = painSwapsForSession(session, ["wrist"], EXERCISES);
    expect(swaps).toHaveLength(1);
    expect(swaps[0]!.fromExerciseId).toBe("front-squat");
    const alternative = EXERCISES.find((exercise) => exercise.id === swaps[0]!.toExerciseId)!;
    expect(alternative.jointStressTags).not.toContain("wrist");
  });

  it("leaves a slot alone when nothing in it stresses the reported region", () => {
    const swaps = painSwapsForSession(session, ["shoulder"], EXERCISES);
    expect(swaps.find((swap) => swap.fromExerciseId === "front-squat")).toBeUndefined();
  });

  it("falls back to movement pattern when every other exercise in the swap group also stresses the region", () => {
    const repBased = { prescribedDuration: undefined, prescribedReps: 8 };
    const sore = makeExercise({ id: "sore-squat", movementPattern: "squat", exerciseClass: "compound", swapGroup: "squat", jointStressTags: ["knee"], ...repBased });
    const onlyGroupmate = makeExercise({ id: "also-sore-squat", movementPattern: "squat", exerciseClass: "compound", swapGroup: "squat", jointStressTags: ["knee"], ...repBased });
    const patternMatch = makeExercise({ id: "pattern-match-squat", movementPattern: "squat", exerciseClass: "compound", jointStressTags: [], ...repBased });
    const library = [sore, onlyGroupmate, patternMatch];
    const sessionWithSoreSquat: PresetSession = { id: "day", dayLabel: "Day", focus: "Legs", slots: [{ exerciseId: "sore-squat", sets: 3, reps: { min: 6, max: 10 } }] };

    const swaps = painSwapsForSession(sessionWithSoreSquat, ["knee"], library);
    expect(swaps).toEqual([{ fromExerciseId: "sore-squat", toExerciseId: "pattern-match-squat", reason: "Swapped — avoids your reported pain." }]);
  });

  it("applyPainSwaps replaces only the swapped slots' exercise, keeping everything else", () => {
    const swaps = painSwapsForSession(session, ["wrist"], EXERCISES);
    const adapted = applyPainSwaps(session, swaps);
    expect(adapted.slots[0]!.exerciseId).toBe(swaps[0]!.toExerciseId);
    expect(adapted.slots[0]!.sets).toBe(3);
    expect(adapted.slots[1]).toEqual(session.slots[1]);
  });
});

describe("painSwapsForSession, counting compatibility", () => {
  it("never swaps a reps-counted slot to a seconds-counted candidate (or the reverse)", () => {
    // Back Squat (reps) and bodyweight-squat-pulses (seconds) share swapGroup "squat" and both avoid "hip" —
    // but swapping to a seconds-counted exercise would break how the slot is prescribed (strength-builder.ts).
    const squatSession: PresetSession = { id: "day", dayLabel: "Day", focus: "Legs", slots: [{ exerciseId: "squats", sets: 3, reps: { min: 6, max: 10 } }] };
    const swaps = painSwapsForSession(squatSession, ["hip"], EXERCISES);
    expect(swaps.find((swap) => swap.toExerciseId === "bodyweight-squat-pulses")).toBeUndefined();
  });
});

describe("painReportedRepeatedly", () => {
  it("is false with no pain today", () => {
    expect(painReportedRepeatedly([], [["knee"]])).toBe(false);
  });

  it("is true when today's region also showed up in a recent check-in", () => {
    expect(painReportedRepeatedly(["knee"], [["knee"]])).toBe(true);
  });

  it("is false when today's region never showed up recently", () => {
    expect(painReportedRepeatedly(["knee"], [["shoulder"]])).toBe(false);
  });
});
