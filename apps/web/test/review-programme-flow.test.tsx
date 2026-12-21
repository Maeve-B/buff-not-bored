import type { PresetProgramme } from "@buff-not-bored/domain";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewProgrammeScreen } from "@/components/programme/ReviewProgrammeScreen";
import { acceptGeneratedProgramme, generateProgrammeForReview } from "@/lib/actions/programme-review";

const refresh = vi.fn();
const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh, push }),
}));

vi.mock("@/lib/actions/programme-review", () => ({
  generateProgrammeForReview: vi.fn(),
  acceptGeneratedProgramme: vi.fn(async () => ({ ok: true, programme: undefined })),
}));

beforeEach(() => {
  refresh.mockClear();
  push.mockClear();
  vi.mocked(acceptGeneratedProgramme).mockClear();
  vi.mocked(generateProgrammeForReview).mockClear();
});

const programme: PresetProgramme = {
  id: "a-generated-programme",
  name: "Your 2-day hypertrophy programme",
  source: "generated",
  goal: "hypertrophy",
  explanations: ["Day 1: Goblet Squat for lower body."],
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
  ],
};

const exerciseNames = { "goblet-squat": "Goblet Squat", "push-ups": "Push-Ups" };

describe("Reviewing a generated programme (S-013, §12 Phase 1 item 12)", () => {
  it("shows the programme's sessions, slots and explanations", () => {
    render(<ReviewProgrammeScreen programme={programme} exerciseNames={exerciseNames} />);
    expect(screen.getByText("Your 2-day hypertrophy programme")).toBeInTheDocument();
    expect(screen.getByText("Day 1 · Goblet Squat and Push-Ups")).toBeInTheDocument();
    expect(screen.getByText("Goblet Squat — 3×8-12")).toBeInTheDocument();
    expect(screen.getByText("Day 1: Goblet Squat for lower body.")).toBeInTheDocument();
  });

  it("regenerating re-runs the generator and shows what it returns", async () => {
    const user = userEvent.setup();
    vi.mocked(generateProgrammeForReview).mockResolvedValue({
      ok: true,
      programme: { ...programme, name: "Your 2-day hypertrophy programme (again)" },
    });
    render(<ReviewProgrammeScreen programme={programme} exerciseNames={exerciseNames} />);
    await user.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(await screen.findByText("Your 2-day hypertrophy programme (again)")).toBeInTheDocument();
  });

  it("accepting calls acceptGeneratedProgramme and offers to go to Strength", async () => {
    const user = userEvent.setup();
    render(<ReviewProgrammeScreen programme={programme} exerciseNames={exerciseNames} />);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(acceptGeneratedProgramme).toHaveBeenCalledWith();
    expect(await screen.findByText("This is your programme now.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Go to Strength" }));
    expect(push).toHaveBeenCalledWith("/strength");
  });

  it("shows an error and lets you try again if accepting fails", async () => {
    const user = userEvent.setup();
    vi.mocked(acceptGeneratedProgramme).mockResolvedValueOnce({ ok: false, error: "Your training needs aren't saved yet." });
    render(<ReviewProgrammeScreen programme={programme} exerciseNames={exerciseNames} />);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(await screen.findByText("Your training needs aren't saved yet.")).toBeInTheDocument();
    expect(screen.queryByText("This is your programme now.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept" })).not.toBeDisabled();
  });
});
