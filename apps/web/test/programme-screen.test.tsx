import type { PresetProgramme } from "@buff-not-bored/domain";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StrengthScreen } from "@/components/strength/StrengthScreen";
import { saveStartingWeight } from "@/lib/actions/exercise-capability";
import { persistWorkoutSnapshot } from "@/lib/actions/save-workout";
import { getInitialStrengthState, useStrengthStore } from "@/lib/strength-store";

// Same mocking rationale as test/strength-flow.test.tsx: UI flow tests don't hit a real database.
vi.mock("@/lib/actions/save-workout", () => ({
  persistWorkoutSnapshot: vi.fn(async () => ({ ok: true, id: "mock-workout-id" })),
}));
vi.mock("@/lib/actions/exercise-capability", () => ({
  saveStartingWeight: vi.fn(async () => ({ ok: true, saved: true })),
}));

beforeEach(() => {
  useStrengthStore.setState(getInitialStrengthState());
  vi.mocked(saveStartingWeight).mockClear();
  vi.mocked(persistWorkoutSnapshot).mockClear();
});

const generatedProgramme: PresetProgramme = {
  id: "a-generated-programme",
  name: "Your 2-day hypertrophy programme",
  source: "generated",
  goal: "hypertrophy",
  sessions: [
    {
      id: "generated-day-1",
      dayLabel: "Day 1",
      focus: "Goblet Squat and Push-Ups",
      slots: [
        { exerciseId: "goblet-squat", sets: 3, reps: { min: 8, max: 12 } },
        { exerciseId: "push-ups", sets: 3, reps: { min: 8, max: 12 } },
      ],
    },
    {
      id: "generated-day-2",
      dayLabel: "Day 2",
      focus: "Reverse Lunge and Lat Pulldown",
      slots: [
        { exerciseId: "reverse-lunge", sets: 3, reps: { min: 8, max: 12 } },
        { exerciseId: "lat-pulldown", sets: 3, reps: { min: 8, max: 12 } },
      ],
    },
  ],
};

describe("Strength runs your active programme (S-012, §9.3)", () => {
  it("falls back to Preset Programme 1 when the page passes no programme", () => {
    render(<StrengthScreen currentWeights={{}} />);
    expect(screen.getByText("Full Body 3× + Pull-Up")).toBeInTheDocument();
  });

  it("shows a generated programme's name and sessions once the page loads it", () => {
    render(<StrengthScreen programme={generatedProgramme} currentWeights={{}} />);
    expect(screen.getByText("Your 2-day hypertrophy programme")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Day 1" })).toBeInTheDocument();
    expect(screen.getByText("Goblet Squat and Push-Ups")).toBeInTheDocument();
    expect(screen.getByText("2 exercises · 6 sets")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Day 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Day 2" })).toBeInTheDocument();
  });

  it("doesn't swap your programme mid-workout, even if the page re-renders with a different one", async () => {
    const { rerender } = render(<StrengthScreen programme={generatedProgramme} currentWeights={{}} />);
    useStrengthStore.getState().startWorkout();
    rerender(<StrengthScreen programme={{ ...generatedProgramme, name: "A newer generated programme" }} currentWeights={{}} />);
    expect(screen.queryByText("A newer generated programme")).not.toBeInTheDocument();
  });
});
