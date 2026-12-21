import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { EXERCISE_PROFILES } from "../src/data/exercise-profiles.js";
import { PRESET_PROGRAMME_1 } from "../src/data/preset-programme-1.js";
import type { Exercise } from "../src/entities/exercise.js";
import { findPresetSession } from "../src/entities/preset-programme.js";
import { applyLightDay } from "../src/engine/light-day.js";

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

describe("applyLightDay", () => {
  it("swaps an exercise for its light alternative, keeping the slot's sets/reps and superset pairing", () => {
    const heavy = makeExercise({
      id: "heavy-squat", movementPattern: "squat", exerciseClass: "compound", lightAlternativeIds: ["easy-squat"], prescribedDuration: undefined, prescribedReps: 8,
    });
    const light = makeExercise({ id: "easy-squat", movementPattern: "squat", exerciseClass: "isolation", prescribedDuration: undefined, prescribedReps: 8 });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Monday", focus: "Legs", slots: [{ exerciseId: heavy.id, sets: 3, reps: { min: 6, max: 10 }, supersetGroup: "a" }] },
      [heavy, light],
    );

    expect(session.slots).toEqual([{ exerciseId: light.id, sets: 3, reps: { min: 6, max: 10 }, supersetGroup: "a" }]);
  });

  it("falls back to one fewer set when the only light alternative doesn't fit the slot's shape (reps vs. timed)", () => {
    const heavy = makeExercise({
      id: "heavy-squat", movementPattern: "squat", exerciseClass: "compound", lightAlternativeIds: ["timed-squat"], prescribedDuration: undefined, prescribedReps: 8,
    });
    // A duration-only alternative — can't fill a reps-counted slot.
    const timedOnly = makeExercise({ id: "timed-squat", movementPattern: "squat", exerciseClass: "isolation", prescribedDuration: 30 });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Monday", focus: "Legs", slots: [{ exerciseId: heavy.id, sets: 3, reps: { min: 6, max: 10 } }] },
      [heavy, timedOnly],
    );

    expect(session.slots).toEqual([{ exerciseId: heavy.id, sets: 2, reps: { min: 6, max: 10 } }]);
  });

  it("skips past a ranked alternative that doesn't fit shape to reach one further down the list that does", () => {
    const heavy = makeExercise({
      id: "heavy-squat",
      movementPattern: "squat",
      exerciseClass: "compound",
      lightAlternativeIds: ["timed-squat", "easy-squat"],
      prescribedDuration: undefined,
      prescribedReps: 8,
    });
    const timedOnly = makeExercise({ id: "timed-squat", movementPattern: "squat", exerciseClass: "isolation", prescribedDuration: 30 });
    const light = makeExercise({ id: "easy-squat", movementPattern: "squat", exerciseClass: "isolation", prescribedDuration: undefined, prescribedReps: 8 });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Monday", focus: "Legs", slots: [{ exerciseId: heavy.id, sets: 3, reps: { min: 6, max: 10 } }] },
      [heavy, timedOnly, light],
    );

    expect(session.slots).toEqual([{ exerciseId: light.id, sets: 3, reps: { min: 6, max: 10 } }]);
  });

  it("keeps the same exercise with one fewer set when there's no light alternative (D-016)", () => {
    const noAlternative = makeExercise({ id: "no-alt", movementPattern: "hinge", exerciseClass: "compound" });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Monday", focus: "Legs", slots: [{ exerciseId: noAlternative.id, sets: 3, reps: { min: 5, max: 8 } }] },
      [noAlternative],
    );

    expect(session.slots).toEqual([{ exerciseId: noAlternative.id, sets: 2, reps: { min: 5, max: 8 } }]);
  });

  it("never drops a single-set exercise below one set", () => {
    const noAlternative = makeExercise({ id: "no-alt", movementPattern: "hinge", exerciseClass: "compound" });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Monday", focus: "Legs", slots: [{ exerciseId: noAlternative.id, sets: 1, reps: { min: 5, max: 8 } }] },
      [noAlternative],
    );

    expect(session.slots[0]!.sets).toBe(1);
  });

  it("leaves a timed (seconds) slot's range alone, only touching sets or the exercise id", () => {
    const noAlternative = makeExercise({ id: "carry", movementPattern: "carry", exerciseClass: "compound" });

    const session = applyLightDay(
      { id: "s1", dayLabel: "Friday", focus: "Legs", slots: [{ exerciseId: noAlternative.id, sets: 3, seconds: { min: 30, max: 45 } }] },
      [noAlternative],
    );

    expect(session.slots[0]).toEqual({ exerciseId: noAlternative.id, sets: 2, seconds: { min: 30, max: 45 } });
  });

  it("a real preset session (Monday) still has every slot with at least one set after lightening", () => {
    const monday = findPresetSession(PRESET_PROGRAMME_1, "monday")!;
    const lightened = applyLightDay(monday, EXERCISES);

    expect(lightened.slots).toHaveLength(monday.slots.length);
    expect(lightened.slots.every((slot) => slot.sets >= 1)).toBe(true);
    expect(lightened.id).toBe(monday.id);
  });

  it("picks Back Squat's reps-shaped alternative (goblet-squat), not its duration-only first-listed one", () => {
    const monday = findPresetSession(PRESET_PROGRAMME_1, "monday")!;
    const index = monday.slots.findIndex((slot) => slot.exerciseId === "squats");
    const lightened = applyLightDay(monday, EXERCISES);

    expect(lightened.slots[index]).toEqual({ ...monday.slots[index], exerciseId: "goblet-squat" });
  });
});
