import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import {
  STANDALONE_ADVANCED_LEGS,
  STANDALONE_ADVANCED_PULL,
  STANDALONE_BODYWEIGHT_CORE,
  STANDALONE_BODYWEIGHT_LEGS,
  STANDALONE_BODYWEIGHT_UPPER_BODY,
  STANDALONE_CORE_BLAST,
  STANDALONE_FULL_BODY,
  STANDALONE_WORKOUTS,
} from "../src/data/built-in-workouts.js";
import { CORE_PATTERNS } from "../src/engine/programme-checker.js";

function exerciseFor(exerciseId: string) {
  const exercise = EXERCISES.find((candidate) => candidate.id === exerciseId);
  expect(exercise, `expected "${exerciseId}" to exist in the library`).toBeDefined();
  return exercise!;
}

describe("Standalone built-in workouts (S-023, D-034, D-035)", () => {
  it("lists every standalone workout, each as its own single-session programme with real slots", () => {
    expect(STANDALONE_WORKOUTS).toHaveLength(10);
    const ids = new Set<string>();
    for (const programme of STANDALONE_WORKOUTS) {
      expect(programme.sessions).toHaveLength(1);
      expect(ids.has(programme.id)).toBe(false);
      ids.add(programme.id);
      for (const slot of programme.sessions[0]!.slots) {
        expect(slot.sets).toBeGreaterThan(0);
        expect(slot.reps ?? slot.seconds).toBeDefined();
        expect(exerciseFor(slot.exerciseId).active).toBe(true);
      }
    }
  });

  it("gives each Lower Body and Upper Body addition a plain-language focus and a non-empty, library-backed exercise list", () => {
    for (const programme of [
      STANDALONE_BODYWEIGHT_LEGS,
      STANDALONE_ADVANCED_LEGS,
      STANDALONE_BODYWEIGHT_UPPER_BODY,
      STANDALONE_ADVANCED_PULL,
      STANDALONE_BODYWEIGHT_CORE,
    ]) {
      expect(programme.sessions[0]!.slots.length).toBeGreaterThan(0);
      expect(programme.sessions[0]!.focus).toBe(programme.name);
    }
  });

  it("Bodyweight Legs, Bodyweight Upper Body and Bodyweight Core need no equipment beyond a pull-up bar", () => {
    for (const programme of [STANDALONE_BODYWEIGHT_LEGS, STANDALONE_BODYWEIGHT_UPPER_BODY, STANDALONE_BODYWEIGHT_CORE]) {
      for (const slot of programme.sessions[0]!.slots) {
        expect(exerciseFor(slot.exerciseId).equipmentNeeded.every((item) => item === "bodyweight" || item === "pull_up_bar")).toBe(
          true,
        );
      }
    }
  });

  it("Advanced Legs and Advanced Pull each reach an advanced exercise, for a workout at the top of the intensity scale", () => {
    for (const programme of [STANDALONE_ADVANCED_LEGS, STANDALONE_ADVANCED_PULL]) {
      const skillLevels = programme.sessions[0]!.slots.map((slot) => exerciseFor(slot.exerciseId).skillLevel);
      expect(skillLevels).toContain("advanced");
    }
  });

  describe("Full Body", () => {
    const session = STANDALONE_FULL_BODY.sessions[0]!;

    it("is built by the real generator, not a hand-picked list — a squat, a push, a pull and core, each with real reps and sets", () => {
      expect(session.slots.length).toBeGreaterThanOrEqual(4);
      for (const slot of session.slots) {
        expect(slot.sets).toBeGreaterThan(0);
        expect(slot.reps ?? slot.seconds).toBeDefined();
        expect(exerciseFor(slot.exerciseId).active).toBe(true);
      }
    });

    it("is labelled by its focus, not a day, since it's never part of a rotation", () => {
      expect(session.focus).toBe("Full Body");
      expect(session.id).toBe("full-body");
    });
  });

  describe("Core Blast", () => {
    const session = STANDALONE_CORE_BLAST.sessions[0]!;

    it("has one isolation exercise per core movement pattern the library supports", () => {
      expect(session.slots).toHaveLength(CORE_PATTERNS.length);
      for (const slot of session.slots) {
        const exercise = exerciseFor(slot.exerciseId);
        expect(exercise.exerciseClass).toBe("isolation");
        expect(CORE_PATTERNS).toContain(exercise.movementPattern);
      }
    });

    it("follows the same isolation rules as every other isolation slot: 8–12 reps, 3 sets, or 20–30s if held", () => {
      for (const slot of session.slots) {
        expect(slot.sets).toBe(3);
        if (slot.seconds) {
          expect(slot.seconds).toEqual({ min: 20, max: 30 });
        } else {
          expect(slot.reps).toEqual({ min: 8, max: 12 });
        }
      }
    });

    it("times the one held exercise (Side Plank) instead of giving it a rep range", () => {
      const sidePlank = session.slots.find((slot) => slot.exerciseId === "side-plank");
      expect(sidePlank?.seconds).toEqual({ min: 20, max: 30 });
      expect(sidePlank?.reps).toBeUndefined();
    });
  });
});
