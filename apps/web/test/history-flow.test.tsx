import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { HistoryList } from "@/components/HistoryList";
import { getInitialState, useAppStore } from "@/lib/store";
import { getTodayWorkout } from "@/lib/workout-service";

beforeEach(() => {
  useAppStore.setState(getInitialState());
});

describe("Flow 9: View history (S-007)", () => {
  it("shows an empty state with nothing in this tab or the database", () => {
    render(<HistoryList persisted={[]} />);
    expect(screen.getByText("No workouts yet")).toBeInTheDocument();
  });

  it("lists a workout completed in this tab, with date, type, duration, and exercises completed", () => {
    const session = getTodayWorkout();
    useAppStore.setState({
      history: [
        {
          id: "workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body",
          workoutType: "circuit" as const,
          durationMs: 47 * 60_000,
          totalExercises: 25,
          exercisesCompleted: 22,
          session,
          setLogs: [],
        },
      ],
    });

    render(<HistoryList persisted={[]} />);
    expect(screen.getByText("Full Body")).toBeInTheDocument();
    expect(screen.getByText("47 min")).toBeInTheDocument();
    expect(screen.getByText("22/25 exercises")).toBeInTheDocument();
  });

  it("shows the most recent workout first, across this tab and the database", () => {
    const session = getTodayWorkout();
    useAppStore.setState({
      history: [
        {
          id: "workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body",
          workoutType: "circuit" as const,
          durationMs: 47 * 60_000,
          totalExercises: 25,
          exercisesCompleted: 22,
          session,
          setLogs: [],
        },
      ],
    });

    render(
      <HistoryList
        persisted={[
          { id: "workout-2", dateIso: "2026-08-26", name: "Full Body", workoutType: "circuit", status: "completed", totalSets: 25, setsCompleted: 20 },
        ]}
      />,
    );
    expect(screen.getAllByText("Full Body")).toHaveLength(2);
    const cards = screen.getAllByTestId("history-entry");
    // The database entry (more recent) comes first; it has a done-count read back from the database, but no duration (not stored for it).
    expect(cards[0]!.textContent).toMatch(/20\/25 exercises/);
    expect(cards[0]!.textContent).not.toMatch(/min/);
    expect(cards[1]!.textContent).toMatch(/22\/25 exercises/);
  });

  it("doesn't duplicate a workout that's in both this tab's store and the database", () => {
    const session = getTodayWorkout();
    useAppStore.setState({
      history: [
        {
          id: "workout-1",
          dateIso: new Date("2026-08-24T10:00:00Z").toISOString(),
          workoutName: "Full Body",
          workoutType: "circuit" as const,
          durationMs: 47 * 60_000,
          totalExercises: 25,
          exercisesCompleted: 22,
          session,
          setLogs: [],
        },
      ],
    });

    render(
      <HistoryList
        persisted={[
          { id: "workout-1", dateIso: "2026-08-24", name: "Full Body", workoutType: "circuit", status: "completed", totalSets: 25, setsCompleted: 22 },
        ]}
      />,
    );
    expect(screen.getAllByText("Full Body")).toHaveLength(1);
    expect(screen.getByText("22/25 exercises")).toBeInTheDocument();
  });

  it("a workout read back from the database alone shows its duration, done-count and heaviest weight, surviving a reload", () => {
    render(
      <HistoryList
        persisted={[
          {
            id: "workout-3",
            dateIso: "2026-08-20",
            name: "Monday · Squat and push",
            workoutType: "classic_strength",
            status: "completed",
            durationMs: 38 * 60_000,
            totalSets: 24,
            setsCompleted: 18,
            topWeightKg: 60,
          },
        ]}
      />,
    );
    expect(screen.getByText("Monday · Squat and push")).toBeInTheDocument();
    expect(screen.getByText("Classic Strength")).toBeInTheDocument();
    expect(screen.getByText("38 min")).toBeInTheDocument();
    expect(screen.getByText("18/24 sets")).toBeInTheDocument();
    expect(screen.getByText("Top set 60kg")).toBeInTheDocument();
  });

  it("a workout saved before the duration/weight column existed shows its done-count, with no duration or weight line invented", () => {
    render(
      <HistoryList
        persisted={[
          { id: "workout-4", dateIso: "2026-08-20", name: "Monday · Squat and push", workoutType: "classic_strength", status: "completed", totalSets: 24, setsCompleted: 18 },
        ]}
      />,
    );
    expect(screen.getByText("18/24 sets")).toBeInTheDocument();
    expect(screen.queryByText(/min$/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^Top set/)).not.toBeInTheDocument();
  });
});
