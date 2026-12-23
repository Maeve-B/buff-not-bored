import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { PRESET_PROGRAMME_1 } from "../src/data/preset-programme-1.js";
import type { NeedsProfile } from "../src/entities/needs-profile.js";
import { checkProgramme } from "../src/engine/programme-checker.js";
import { generateProgramme } from "../src/engine/programme-generator.js";

/** Roughly Maeve's answers (test/needs-profile.test.ts's own fixture, repeated here so this file reads standalone). */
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

const dumbbellsOnlyBeginner: NeedsProfile = {
  goal: "hypertrophy",
  trainingDuration: "under_2_months",
  trainingKind: "classes",
  techniqueConfidence: "some",
  daysPerWeek: 2,
  preferredDays: [],
  sessionMinutes: 30,
  equipment: ["dumbbells", "bench"],
  heaviestDumbbellKg: 15,
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

const kneeLimitedGeneralFitness: NeedsProfile = {
  goal: "general_fitness",
  emphasis: "core",
  trainingDuration: "2_to_12_months",
  trainingKind: "free_weights",
  techniqueConfidence: "confident",
  daysPerWeek: 4,
  preferredDays: [1, 2, 4, 6],
  sessionMinutes: 45,
  equipment: ["barbell", "rack", "dumbbells", "bench", "cable", "machine", "pull_up_bar", "bodyweight"],
  limitations: ["knee"],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

const bodyweightOnlyAdvanced: NeedsProfile = {
  goal: "strength",
  trainingDuration: "over_a_year",
  trainingKind: "free_weights",
  techniqueConfidence: "confident",
  daysPerWeek: 3,
  preferredDays: [],
  sessionMinutes: 40,
  equipment: ["bodyweight", "pull_up_bar"],
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

const PROFILES: Array<[string, NeedsProfile]> = [
  ["Maeve's own profile (3 days, full gym)", maeveProfile],
  ["dumbbells-only beginner (2 days)", dumbbellsOnlyBeginner],
  ["knee-limited general fitness (4 days)", kneeLimitedGeneralFitness],
  ["bodyweight-and-pull-up-bar-only advanced (3 days)", bodyweightOnlyAdvanced],
];

describe("generateProgramme — determinism", () => {
  it("gives the same programme for the same profile and library", () => {
    const first = generateProgramme(maeveProfile, EXERCISES);
    const second = generateProgramme(maeveProfile, EXERCISES);
    expect(second).toEqual(first);
  });
});

describe.each(PROFILES)("generateProgramme — %s", (_label, profile) => {
  const programme = generateProgramme(profile, EXERCISES);

  it("builds one full-body session per day requested", () => {
    expect(programme.sessions).toHaveLength(profile.daysPerWeek);
    expect(programme.sessions.every((session) => session.slots.length > 0)).toBe(true);
  });

  it("passes the §6.4 rule checker with no violations", () => {
    const result = checkProgramme(programme, EXERCISES, {
      equipment: profile.equipment,
      limitations: profile.limitations,
      avoidExerciseIds: profile.avoidExerciseIds,
    });
    expect(result.violations).toEqual([]);
    expect(result.passed).toBe(true);
  });

  it("never uses equipment outside the profile, or an avoided exercise", () => {
    const byId = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));
    for (const session of programme.sessions) {
      for (const slot of session.slots) {
        const exercise = byId.get(slot.exerciseId)!;
        expect(exercise.equipmentNeeded.every((item) => profile.equipment.includes(item))).toBe(true);
        expect(profile.avoidExerciseIds).not.toContain(exercise.id);
        expect(exercise.jointStressTags.some((tag) => profile.limitations.includes(tag))).toBe(false);
      }
    }
  });

  it("carries plain-language explanations", () => {
    expect(programme.explanations!.length).toBeGreaterThan(0);
  });
});

describe("generateProgramme — Maeve's profile compared with Preset Programme 1", () => {
  const generated = generateProgramme(maeveProfile, EXERCISES);

  it("reads as a sensible full-body programme alongside Preset 1: same day count, both pass the checker", () => {
    expect(generated.sessions).toHaveLength(PRESET_PROGRAMME_1.sessions.length);

    const presetResult = checkProgramme(PRESET_PROGRAMME_1, EXERCISES);
    const generatedResult = checkProgramme(generated, EXERCISES, {
      equipment: maeveProfile.equipment,
      limitations: maeveProfile.limitations,
      avoidExerciseIds: maeveProfile.avoidExerciseIds,
    });
    expect(presetResult.passed).toBe(true);
    expect(generatedResult.passed).toBe(true);

    // Both cover squat and hinge, and both push and pull directions, across the week —
    // same weekly-coverage shape, by construction rather than by matching exact exercises.
    const onlyCoreGaps = (result: typeof presetResult) => result.explainedGaps.every((gap) => gap.pattern === "core");
    expect(onlyCoreGaps(presetResult)).toBe(true);
    expect(onlyCoreGaps(generatedResult)).toBe(true);
  });

  it("honours Maeve's own favourite (squats) at least once", () => {
    const usedIds = generated.sessions.flatMap((session) => session.slots.map((slot) => slot.exerciseId));
    expect(usedIds).toContain("squats");
  });
});

describe("generateProgramme — Hourglass and Inverted triangle focus (2026-12-23)", () => {
  const byId = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));
  const noEmphasis: NeedsProfile = { ...maeveProfile, emphasis: undefined };

  function totalSetsFor(profile: NeedsProfile, muscles: string[]): number {
    const programme = generateProgramme(profile, EXERCISES);
    return programme.sessions
      .flatMap((session) => session.slots)
      .filter((slot) => byId.get(slot.exerciseId)!.primaryMuscles.some((m) => muscles.includes(m)))
      .reduce((total, slot) => total + slot.sets, 0);
  }

  function totalSetsPerSession(profile: NeedsProfile): number[] {
    const programme = generateProgramme(profile, EXERCISES);
    return programme.sessions.map((session) => session.slots.reduce((total, slot) => total + slot.sets, 0));
  }

  it("gives a Hourglass week measurably more glute/shoulder/upper-back work than the same profile with no focus", () => {
    const focusMuscles = ["glutes", "lateral_deltoids", "anterior_deltoids", "rear_deltoids", "upper_back"];
    const withFocus = totalSetsFor({ ...maeveProfile, emphasis: "hourglass" }, focusMuscles);
    const without = totalSetsFor(noEmphasis, focusMuscles);
    expect(withFocus).toBeGreaterThan(without);
  });

  it("gives an Inverted triangle week measurably more shoulder/chest/upper-back work than the same profile with no focus", () => {
    const focusMuscles = ["lateral_deltoids", "anterior_deltoids", "rear_deltoids", "chest", "upper_chest", "upper_back"];
    const withFocus = totalSetsFor({ ...maeveProfile, emphasis: "inverted_triangle" }, focusMuscles);
    const without = totalSetsFor(noEmphasis, focusMuscles);
    expect(withFocus).toBeGreaterThan(without);
  });

  it("doesn't change how many sets a session has compared with any other emphasis today, just which exercises fill them", () => {
    // An emphasis (new or existing) always adds one more accessory slot than no emphasis at all —
    // that's unchanged by this feature. The guarantee this feature adds is that Hourglass/Inverted
    // triangle add no *more* than an existing emphasis already does.
    const existingEmphasisSets = totalSetsPerSession({ ...maeveProfile, emphasis: "glutes" });
    expect(totalSetsPerSession({ ...maeveProfile, emphasis: "hourglass" })).toEqual(existingEmphasisSets);
    expect(totalSetsPerSession({ ...maeveProfile, emphasis: "inverted_triangle" })).toEqual(existingEmphasisSets);
  });

  it("still passes the §6.4 rule checker — a focus preference never overrides a rule", () => {
    for (const emphasis of ["hourglass", "inverted_triangle"] as const) {
      const programme = generateProgramme({ ...maeveProfile, emphasis }, EXERCISES);
      const result = checkProgramme(programme, EXERCISES, {
        equipment: maeveProfile.equipment,
        limitations: maeveProfile.limitations,
        avoidExerciseIds: maeveProfile.avoidExerciseIds,
      });
      expect(result.violations).toEqual([]);
      expect(result.passed).toBe(true);
    }
  });
});
