import type { PresetProgramme } from "@buff-not-bored/domain";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgrammesScreen } from "@/components/ProgrammesScreen";

const exerciseNames = { "back-squat": "Back Squat", "db-bench-press": "DB Bench Press" };

const activeProgramme: PresetProgramme = {
  id: "preset-1",
  name: "Full Body 3× + Pull-Up",
  source: "preset",
  goal: "strength",
  sessions: [
    {
      id: "monday",
      dayLabel: "Monday",
      focus: "Squat and push",
      slots: [
        { exerciseId: "back-squat", sets: 3, reps: { min: 6, max: 10 } },
        { exerciseId: "db-bench-press", sets: 3, reps: { min: 8, max: 12 } },
      ],
    },
  ],
};

describe("Programmes tab shows your real active programme (Discovered: was a hardcoded sample plan)", () => {
  it("shows the active programme's name, sessions and exercises with sets and reps — no invented weeks", () => {
    render(<ProgrammesScreen programme={activeProgramme} exerciseNames={exerciseNames} />);

    expect(screen.getByText("Full Body 3× + Pull-Up")).toBeInTheDocument();
    expect(screen.getByText("1 session a week")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Monday · Squat and push" })).toBeInTheDocument();
    expect(screen.getByText("Back Squat — 3×6–10")).toBeInTheDocument();
    expect(screen.getByText("DB Bench Press — 3×8–12")).toBeInTheDocument();
    expect(screen.queryByText(/Week \d/)).not.toBeInTheDocument();
  });

  it("pluralises the session count", () => {
    const threeSessionProgramme: PresetProgramme = {
      ...activeProgramme,
      sessions: [0, 1, 2].map((i) => ({ ...activeProgramme.sessions[0]!, id: `session-${i}` })),
    };
    render(<ProgrammesScreen programme={threeSessionProgramme} exerciseNames={exerciseNames} />);
    expect(screen.getByText("3 sessions a week")).toBeInTheDocument();
  });

  it("offers a way to build a new programme", () => {
    render(<ProgrammesScreen programme={activeProgramme} exerciseNames={exerciseNames} />);
    expect(screen.getByRole("link", { name: "Build a new programme" })).toHaveAttribute("href", "/programme/new");
  });

  it("falls back to an exercise's id if its name isn't in the lookup", () => {
    render(<ProgrammesScreen programme={activeProgramme} exerciseNames={{}} />);
    expect(screen.getByText("back-squat — 3×6–10")).toBeInTheDocument();
  });

  it("shows a timed slot in seconds", () => {
    const withTimedSlot: PresetProgramme = {
      ...activeProgramme,
      sessions: [
        {
          id: "friday",
          dayLabel: "Friday",
          focus: "Core",
          slots: [{ exerciseId: "plank", sets: 3, seconds: { min: 20, max: 30 } }],
        },
      ],
    };
    render(<ProgrammesScreen programme={withTimedSlot} exerciseNames={{ plank: "Plank" }} />);
    expect(screen.getByText("Plank — 3×20–30s")).toBeInTheDocument();
  });

  it("shows a single number, not a repeated range, when a slot's reps are a fixed count (e.g. Cable Woodchop, 10 per side)", () => {
    const withFixedRepsSlot: PresetProgramme = {
      ...activeProgramme,
      sessions: [
        {
          id: "monday",
          dayLabel: "Monday",
          focus: "Core",
          slots: [{ exerciseId: "cable-woodchop", sets: 2, reps: { min: 10, max: 10 } }],
        },
      ],
    };
    render(<ProgrammesScreen programme={withFixedRepsSlot} exerciseNames={{ "cable-woodchop": "Cable Woodchop" }} />);
    expect(screen.getByText("Cable Woodchop — 2×10")).toBeInTheDocument();
  });
});
