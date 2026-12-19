import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { EXERCISE_PROFILES } from "../src/data/exercise-profiles.js";
import { PRESET_PROGRAMME_1 } from "../src/data/preset-programme-1.js";
import type { Exercise } from "../src/entities/exercise.js";
import type { PresetProgramme, PresetSession } from "../src/entities/preset-programme.js";
import { checkProgramme } from "../src/engine/programme-checker.js";

/** A minimal, valid Exercise built from a real v2 profile (plank) so every required field is present; override only what the test cares about. */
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
    ...overrides,
  };
}

function session(id: string, dayLabel: string, slots: PresetSession["slots"]): PresetSession {
  return { id, dayLabel, focus: dayLabel, slots };
}

describe("checkProgramme — Preset Programme 1 (the backlog's own acceptance test)", () => {
  it("passes with no violations, and only the known, library-wide core gap", () => {
    const result = checkProgramme(PRESET_PROGRAMME_1, EXERCISES);

    expect(result.violations).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.explainedGaps.length).toBeGreaterThan(0);
    expect(result.explainedGaps.every((gap) => gap.pattern === "core")).toBe(true);
  });
});

describe("checkProgramme — rule 1 (compound before isolation)", () => {
  const compoundSquat = makeExercise({ id: "compound-squat", movementPattern: "squat", exerciseClass: "compound", primaryMuscles: ["quads"] });
  const isolationCurl = makeExercise({ id: "isolation-curl", movementPattern: "elbow_flexion", exerciseClass: "isolation", primaryMuscles: ["biceps"] });

  it("accepts compound work before isolation work", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [
        { exerciseId: compoundSquat.id, sets: 3, reps: { min: 5, max: 5 } },
        { exerciseId: isolationCurl.id, sets: 3, reps: { min: 10, max: 10 } },
      ])],
    };
    const result = checkProgramme(programme, [compoundSquat, isolationCurl]);
    expect(result.violations.filter((v) => v.rule === "order")).toEqual([]);
  });

  it("flags compound work placed after isolation work", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [
        { exerciseId: isolationCurl.id, sets: 3, reps: { min: 10, max: 10 } },
        { exerciseId: compoundSquat.id, sets: 3, reps: { min: 5, max: 5 } },
      ])],
    };
    const result = checkProgramme(programme, [compoundSquat, isolationCurl]);
    expect(result.violations.some((v) => v.rule === "order")).toBe(true);
    expect(result.passed).toBe(false);
  });

  it("excludes assisted/ladder skill work and loaded carries from the ordering check (§10.1)", () => {
    const assistedPullUp = makeExercise({
      id: "assisted", movementPattern: "vertical_pull", exerciseClass: "compound", loadDirection: "reduce_assistance",
    });
    const carry = makeExercise({ id: "carry", movementPattern: "carry", exerciseClass: "compound" });
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [
        { exerciseId: assistedPullUp.id, sets: 3, reps: { min: 5, max: 5 } },
        { exerciseId: isolationCurl.id, sets: 3, reps: { min: 10, max: 10 } },
        { exerciseId: carry.id, sets: 3, seconds: { min: 30, max: 30 } },
      ])],
    };
    const result = checkProgramme(programme, [assistedPullUp, isolationCurl, carry]);
    expect(result.violations.filter((v) => v.rule === "order")).toEqual([]);
  });
});

describe("checkProgramme — rule 2 (no adjacent same-muscle work, unless superset)", () => {
  const rowA = makeExercise({ id: "row-a", movementPattern: "horizontal_pull", exerciseClass: "compound", primaryMuscles: ["lats", "biceps"] });
  const curlB = makeExercise({ id: "curl-b", movementPattern: "elbow_flexion", exerciseClass: "isolation", primaryMuscles: ["biceps"] });

  it("flags two adjacent slots that share a primary muscle, with no superset pairing", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [
        { exerciseId: rowA.id, sets: 3, reps: { min: 10, max: 10 } },
        { exerciseId: curlB.id, sets: 3, reps: { min: 10, max: 10 } },
      ])],
    };
    const result = checkProgramme(programme, [rowA, curlB]);
    expect(result.violations.some((v) => v.rule === "adjacent-muscle")).toBe(true);
  });

  it("does not flag the same pair when they're a deliberate superset", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [
        { exerciseId: rowA.id, sets: 3, reps: { min: 10, max: 10 }, supersetGroup: "a" },
        { exerciseId: curlB.id, sets: 3, reps: { min: 10, max: 10 }, supersetGroup: "a" },
      ])],
    };
    const result = checkProgramme(programme, [rowA, curlB]);
    expect(result.violations.filter((v) => v.rule === "adjacent-muscle")).toEqual([]);
  });
});

describe("checkProgramme — rules 3a/3b (coverage: violation vs. explained gap, D-016)", () => {
  const squat = makeExercise({
    id: "squat", movementPattern: "squat", exerciseClass: "compound", primaryMuscles: ["quads"], equipmentNeeded: ["barbell", "rack"],
  });
  const horizontalPush = makeExercise({ id: "push", movementPattern: "horizontal_push", exerciseClass: "compound", primaryMuscles: ["chest"] });
  const horizontalPull = makeExercise({ id: "pull", movementPattern: "horizontal_pull", exerciseClass: "compound", primaryMuscles: ["lats"] });
  const fullSet = [squat, horizontalPush, horizontalPull];

  function programmeMissing(excludeId: string): PresetProgramme {
    const slots = fullSet.filter((e) => e.id !== excludeId).map((e) => ({ exerciseId: e.id, sets: 3, reps: { min: 5, max: 5 } }));
    return { id: "p", name: "p", source: "preset", goal: "strength", sessions: [session("s1", "Day 1", slots)] };
  }

  it("is a violation when the library has an eligible exercise that would have covered the gap", () => {
    const result = checkProgramme(programmeMissing("squat"), fullSet);
    expect(result.violations.some((v) => v.rule === "session-coverage" || v.rule === "weekly-coverage")).toBe(true);
    expect(result.passed).toBe(false);
  });

  it("is an explained gap, not a violation, when equipment constraints rule out every candidate (D-016)", () => {
    const result = checkProgramme(programmeMissing("squat"), fullSet, { equipment: ["bodyweight"] });
    expect(result.violations.some((v) => v.rule === "session-coverage" || v.rule === "weekly-coverage")).toBe(false);
    expect(result.explainedGaps.some((g) => g.pattern === "squat")).toBe(true);
    expect(result.passed).toBe(true);
  });
});

describe("checkProgramme — rule 4 (avoids and limitations)", () => {
  const kneeExercise = makeExercise({ id: "knee-ex", movementPattern: "squat", exerciseClass: "compound", jointStressTags: ["knee"] });

  it("flags a used exercise that stresses a limited joint", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [{ exerciseId: kneeExercise.id, sets: 3, reps: { min: 5, max: 5 } }])],
    };
    const result = checkProgramme(programme, [kneeExercise], { limitations: ["knee"] });
    expect(result.violations.some((v) => v.rule === "avoid-or-limitation")).toBe(true);
    expect(result.passed).toBe(false);
  });

  it("does not flag it with no limitations given", () => {
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [{ exerciseId: kneeExercise.id, sets: 3, reps: { min: 5, max: 5 } }])],
    };
    const result = checkProgramme(programme, [kneeExercise]);
    expect(result.violations.filter((v) => v.rule === "avoid-or-limitation")).toEqual([]);
  });

  it("flags a used exercise that's on the explicit avoid list, distinct from a limitation tag", () => {
    const plainSquat = makeExercise({ id: "plain-squat", movementPattern: "squat", exerciseClass: "compound" });
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [{ exerciseId: plainSquat.id, sets: 3, reps: { min: 5, max: 5 } }])],
    };
    const result = checkProgramme(programme, [plainSquat], { avoidExerciseIds: [plainSquat.id] });
    expect(result.violations.some((v) => v.rule === "avoid-or-limitation")).toBe(true);
  });

  it("never offers an avoided exercise as a coverage candidate either", () => {
    // The only squat-pattern exercise in the library is also the one avoided — coverage must be an explained gap, not silently "covered" by an exercise that can't actually be used.
    const onlySquat = makeExercise({ id: "only-squat", movementPattern: "squat", exerciseClass: "compound" });
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [])],
    };
    const result = checkProgramme(programme, [onlySquat], { avoidExerciseIds: [onlySquat.id] });
    expect(result.violations.some((v) => v.rule === "session-coverage" || v.rule === "weekly-coverage")).toBe(false);
    expect(result.explainedGaps.some((g) => g.pattern === "squat")).toBe(true);
  });
});

describe("checkProgramme — unknown exercise references", () => {
  it("flags a slot whose exerciseId isn't in the given library, instead of silently dropping it", () => {
    const real = makeExercise({ id: "real-exercise", movementPattern: "squat", exerciseClass: "compound" });
    const programme: PresetProgramme = {
      id: "p", name: "p", source: "preset", goal: "strength",
      sessions: [session("s1", "Day 1", [{ exerciseId: "does-not-exist", sets: 3, reps: { min: 5, max: 5 } }])],
    };
    const result = checkProgramme(programme, [real]);
    expect(result.violations).toContainEqual(expect.objectContaining({ rule: "unknown-exercise", sessionId: "s1" }));
    expect(result.passed).toBe(false);
  });
});
