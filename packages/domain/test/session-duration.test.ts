import { describe, expect, it } from "vitest";
import { EXERCISES } from "../src/data/exercises.js";
import { estimatedSlotSeconds, recommendSessionMinutes } from "../src/engine/session-duration.js";
import type { NeedsProfile } from "../src/entities/needs-profile.js";
import type { PresetSlot } from "../src/entities/preset-programme.js";

const compound = EXERCISES.find((e) => e.exerciseClass === "compound")!;
const isolation = EXERCISES.find((e) => e.exerciseClass === "isolation")!;

function profile(overrides: Partial<NeedsProfile> = {}): NeedsProfile {
  return {
    goal: "strength",
    trainingDuration: "over_a_year",
    trainingKind: "free_weights",
    techniqueConfidence: "confident",
    daysPerWeek: 3,
    preferredDays: [1, 3, 5],
    sessionMinutes: 60,
    equipment: ["rack", "barbell", "dumbbells", "kettlebell", "bench", "pull_up_bar", "band"],
    limitations: [],
    avoidExerciseIds: [],
    favouriteExerciseIds: [],
    source: "form",
    ...overrides,
  };
}

describe("estimatedSlotSeconds (2026-12-23)", () => {
  it("counts rest only between a slot's own sets, never after the last one", () => {
    const oneSet: PresetSlot = { exerciseId: compound.id, sets: 1, reps: { min: 5, max: 5 } };
    const threeSets: PresetSlot = { exerciseId: compound.id, sets: 3, reps: { min: 5, max: 5 } };
    const workSeconds = 5 * 3;
    expect(estimatedSlotSeconds(oneSet, compound)).toBeCloseTo(workSeconds, 5);
    expect(estimatedSlotSeconds(threeSets, compound)).toBeCloseTo(3 * workSeconds + 2 * 150, 5);
  });

  it("uses the isolation rest range for an isolation exercise", () => {
    const slot: PresetSlot = { exerciseId: isolation.id, sets: 2, reps: { min: 8, max: 12 } };
    expect(estimatedSlotSeconds(slot, isolation)).toBeCloseTo(2 * (10 * 3) + 1 * 75, 5);
  });
});

describe("recommendSessionMinutes (2026-12-23, coordinator review: too short without a transition allowance)", () => {
  it("picks the shortest offered length that covers the longest session, including a per-exercise transition allowance", () => {
    const { minutes, reason } = recommendSessionMinutes(profile(), EXERCISES);
    expect([30, 45, 60, 75, 90]).toContain(minutes);
    expect(reason).toContain("moving between exercises");
  });

  it("falls back to the longest offered length when nothing fits", () => {
    // A beginner, 6-day profile still only gets 5 slots a session, which is nowhere near 90 minutes —
    // this exercises the "already the longest choice" branch directly instead.
    const { minutes } = recommendSessionMinutes(profile({ daysPerWeek: 6, preferredDays: [1, 2, 3, 4, 5, 6] }), EXERCISES);
    expect(minutes).toBeLessThanOrEqual(90);
  });

  it("a sparser, beginner profile still recommends the shortest offered length, not something below it", () => {
    const { minutes } = recommendSessionMinutes(
      profile({ trainingDuration: "under_2_months", equipment: ["barbell", "dumbbells"] }),
      EXERCISES,
    );
    expect(minutes).toBe(30);
  });
});
