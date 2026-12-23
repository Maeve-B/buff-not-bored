import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import ProgressPage from "@/app/progress/page";
import { getInitialState, useAppStore } from "@/lib/store";
import { getInitialStrengthState, useStrengthStore } from "@/lib/strength-store";
import { buildStrengthSession, logStrengthSet, STRENGTH_PROGRAMME } from "@/lib/strength-service";
import { getTodayWorkout } from "@/lib/workout-service";

beforeEach(() => {
  useAppStore.setState(getInitialState());
  useStrengthStore.setState(getInitialStrengthState());
});

describe("Flow 10: View progression", () => {
  it("shows an empty state with no logged history", () => {
    render(<ProgressPage />);
    expect(screen.getByText("No progress yet")).toBeInTheDocument();
  });

  it("uses the domain progression engine's recommendation for each logged exercise", () => {
    const session = getTodayWorkout({ squats: 20, deadlifts: 35 });
    useAppStore.setState({
      history: [
        {
          id: "workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body",
          workoutType: "circuit" as const,
          durationMs: 47 * 60_000,
          totalExercises: 25,
          exercisesCompleted: 2,
          session,
          setLogs: [
            // Squats: your 20kg, 20 reps, logged easy performance -> engine recommends increase.
            { exerciseId: "squats", actualWeight: 20, actualReps: 25, completed: true, loggedAt: Date.now() },
            // Deadlifts: your 35kg, 20 reps, met exactly -> engine recommends maintain.
            { exerciseId: "deadlifts", actualWeight: 35, actualReps: 20, completed: true, loggedAt: Date.now() },
          ],
        },
      ],
    });

    render(<ProgressPage />);
    expect(screen.getByText("Back Squat")).toBeInTheDocument();
    expect(screen.getByText(/20kg → 21kg/)).toBeInTheDocument();
    expect(screen.getByText(/Recommended progression/)).toBeInTheDocument();

    expect(screen.getByText("Conventional Deadlift")).toBeInTheDocument();
    expect(screen.getByText(/→ Maintain/)).toBeInTheDocument();
  });

  // Bug: Progress only ever looked at the Circuit flow's history, so a
  // Classic Strength session's own "ready to go up" readiness (shown on
  // its own completion screen, StrengthComplete.tsx) never reached this
  // tab at all.
  it("also shows Classic Strength's readiness for a logged exercise", () => {
    let session = buildStrengthSession(STRENGTH_PROGRAMME, "monday", { squats: 40 });
    // Back Squat: 3 × 6–10 at 40kg — every set at the top of the range, same weight -> ready to go up.
    for (let setNumber = 1; setNumber <= 3; setNumber++) {
      session = logStrengthSet(session, "squats", setNumber, { actualReps: 10, actualWeight: 40 });
    }

    useStrengthStore.setState({
      currentWeights: { squats: 40 },
      history: [
        {
          id: "strength-workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body 3× + Pull-Up",
          workoutType: "classic_strength" as const,
          durationMs: 40 * 60_000,
          totalSets: 19,
          setsCompleted: 3,
          session,
        },
      ],
    });

    render(<ProgressPage />);
    expect(screen.queryByText("No progress yet")).not.toBeInTheDocument();
    expect(screen.getByText("Back Squat")).toBeInTheDocument();
    expect(screen.getByText("Ready to go up")).toBeInTheDocument();
  });

  it("stops showing Classic Strength's readiness once you've already acted on it (D-014)", () => {
    let session = buildStrengthSession(STRENGTH_PROGRAMME, "monday", { squats: 40 });
    for (let setNumber = 1; setNumber <= 3; setNumber++) {
      session = logStrengthSet(session, "squats", setNumber, { actualReps: 10, actualWeight: 40 });
    }

    useStrengthStore.setState({
      // Already bumped to 42.5kg since that session — the nudge has nothing left to say.
      currentWeights: { squats: 42.5 },
      history: [
        {
          id: "strength-workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body 3× + Pull-Up",
          workoutType: "classic_strength" as const,
          durationMs: 40 * 60_000,
          totalSets: 19,
          setsCompleted: 3,
          session,
        },
      ],
    });

    render(<ProgressPage />);
    expect(screen.getByText("No progress yet")).toBeInTheDocument();
  });

  it("never seeds a readiness nudge from a light day (§6.6)", () => {
    let session = buildStrengthSession(STRENGTH_PROGRAMME, "monday", { squats: 40 }, true);
    for (const se of session.exercises) {
      for (const set of se.sets) {
        session = logStrengthSet(session, se.exercise.id, set.setNumber, { actualReps: 99, actualWeight: 40, actualDuration: 99 });
      }
    }

    useStrengthStore.setState({
      currentWeights: { squats: 40 },
      history: [
        {
          id: "light-day-workout",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body 3× + Pull-Up",
          workoutType: "classic_strength" as const,
          durationMs: 40 * 60_000,
          totalSets: session.exercises.flatMap((se) => se.sets).length,
          setsCompleted: session.exercises.flatMap((se) => se.sets).length,
          session,
        },
      ],
    });

    render(<ProgressPage />);
    expect(screen.getByText("No progress yet")).toBeInTheDocument();
  });
});
