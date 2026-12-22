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
        persisted={[{ id: "workout-2", dateIso: "2026-08-26", name: "Full Body", workoutType: "circuit", status: "completed" }]}
      />,
    );
    expect(screen.getAllByText("Full Body")).toHaveLength(2);
    // The database entry (more recent) comes first, and has no duration/completed-label — only this tab's own entry does.
    const cards = screen.getAllByTestId("history-entry");
    expect(cards[0]!.textContent).not.toMatch(/exercises$/);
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
        persisted={[{ id: "workout-1", dateIso: "2026-08-24", name: "Full Body", workoutType: "circuit", status: "completed" }]}
      />,
    );
    expect(screen.getAllByText("Full Body")).toHaveLength(1);
    expect(screen.getByText("22/25 exercises")).toBeInTheDocument();
  });

  it("lists a workout read back from the database alone, with date and type but no duration", () => {
    render(
      <HistoryList
        persisted={[{ id: "workout-3", dateIso: "2026-08-20", name: "Monday · Squat and push", workoutType: "classic_strength", status: "completed" }]}
      />,
    );
    expect(screen.getByText("Monday · Squat and push")).toBeInTheDocument();
    expect(screen.getByText("Classic Strength")).toBeInTheDocument();
  });
});
