import { beforeEach, describe, expect, it } from "vitest";
import { clearExerciseFeedback, getRecentExerciseFeedback, recordExerciseFeedback } from "@/lib/exercise-feedback";

beforeEach(() => {
  localStorage.clear();
});

describe("exercise feedback history (S-019, §6.6)", () => {
  it("starts empty for an exercise with no recorded feedback", () => {
    expect(getRecentExerciseFeedback("squats")).toEqual([]);
  });

  it("remembers feedback across calls, oldest first", () => {
    recordExerciseFeedback("squats", "easy");
    recordExerciseFeedback("squats", "too_hard");
    expect(getRecentExerciseFeedback("squats")).toEqual(["easy", "too_hard"]);
  });

  it("keeps only the two most recent entries", () => {
    recordExerciseFeedback("squats", "easy");
    recordExerciseFeedback("squats", "good");
    recordExerciseFeedback("squats", "failed");
    recordExerciseFeedback("squats", "too_hard");
    expect(getRecentExerciseFeedback("squats")).toEqual(["failed", "too_hard"]);
  });

  it("keeps separate history per exercise", () => {
    recordExerciseFeedback("squats", "failed");
    recordExerciseFeedback("bench-press", "easy");
    expect(getRecentExerciseFeedback("squats")).toEqual(["failed"]);
    expect(getRecentExerciseFeedback("bench-press")).toEqual(["easy"]);
  });

  it("clears an exercise's history so it won't immediately re-trigger", () => {
    recordExerciseFeedback("squats", "failed");
    recordExerciseFeedback("squats", "too_hard");
    clearExerciseFeedback("squats");
    expect(getRecentExerciseFeedback("squats")).toEqual([]);
  });
});
