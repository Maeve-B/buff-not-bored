import type { SavedNeedsProfile } from "@buff-not-bored/domain";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NeedsPage from "@/app/settings/needs/page";
import { finishConversation } from "@/lib/actions/needs-conversation";
import { loadNeedsProfile } from "@/lib/actions/needs-profile";

vi.mock("@/lib/actions/needs-conversation", () => ({
  saveConversationDraft: vi.fn(async () => ({ ok: true })),
  finishConversation: vi.fn(async () => ({ ok: true })),
}));
vi.mock("@/lib/actions/needs-profile", () => ({ loadNeedsProfile: vi.fn() }));
const refresh = vi.fn();
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push }) }));

const savedProfile: SavedNeedsProfile = {
  goal: "hypertrophy",
  emphasis: "pull_up",
  trainingDuration: "2_to_12_months",
  trainingKind: "free_weights",
  techniqueConfidence: "low",
  daysPerWeek: 2,
  preferredDays: [],
  sessionMinutes: 45,
  equipment: ["dumbbells", "bench"],
  heaviestDumbbellKg: 20,
  limitations: ["knee"],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
  confirmedAt: "2026-10-20T10:00:00.000Z",
};

beforeEach(() => {
  vi.mocked(finishConversation).mockClear();
  refresh.mockClear();
});

describe("Your fitness profile in Settings (2026-12-22, replaces 'Your training needs')", () => {
  it("tells you to start from Home when you haven't set one up yet", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue(undefined);
    render(await NeedsPage());
    expect(screen.getByText("You haven't set this up yet — start from Home.")).toBeInTheDocument();
  });

  it("walks through only the fitness-profile questions, starting from your saved answers, and never the programme ones", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue(savedProfile);
    const user = userEvent.setup();
    render(await NeedsPage());

    // Starts on the first profile question, not the goal (a programme question).
    expect(screen.getByText(/How long have you been training regularly\?/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Not now" })).not.toBeInTheDocument(); // a short, one-sitting edit

    await user.click(screen.getByRole("button", { name: "2 to 12 months" }));
    await user.click(screen.getByRole("button", { name: /^Free weights/ }));
    await user.click(screen.getByRole("button", { name: "Not confident yet" }));
    await user.click(screen.getByRole("button", { name: "Carry on" }));
    // Equipment next, not emphasis or days a week — those belong to building a programme.
    expect(screen.getByText(/What equipment do you have\?/)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Dumbbells" })).toBeChecked(); // your saved answer, already ticked
    expect(screen.getByRole("checkbox", { name: "Bench" })).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Done" }));
    await user.click(screen.getByRole("button", { name: "Skip" })); // heaviest dumbbell
    expect(screen.getByRole("checkbox", { name: "Knee" })).toBeChecked(); // your saved answer, already ticked
    await user.click(screen.getByRole("button", { name: "Done" }));
    await user.type(screen.getByRole("textbox", { name: "Note" }), "Goes easy on it");
    await user.click(screen.getByRole("button", { name: "Done" }));
    await user.click(screen.getByRole("button", { name: "Skip" })); // avoid
    await user.click(screen.getByRole("button", { name: "Skip" })); // favourites
    await user.click(screen.getByRole("button", { name: "Skip" })); // likes and dislikes

    expect(screen.getByText(/Here's what I've got/)).toBeInTheDocument();
    expect(screen.queryByText("Goal")).not.toBeInTheDocument(); // not part of the fitness profile

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(finishConversation).toHaveBeenCalledWith(
      expect.objectContaining({
        // the programme answers you already had carry through unchanged
        goal: "hypertrophy",
        emphasis: "pull_up",
        daysPerWeek: 2,
        sessionMinutes: 45,
        // the fitness-profile answers you just gave
        trainingDuration: "2_to_12_months",
        equipment: ["dumbbells", "bench"],
        limitations: ["knee"],
        limitationNote: "Goes easy on it",
      }),
    );
    expect(await screen.findByText("Saved to your fitness profile.")).toBeInTheDocument();
    expect(screen.getByText("Your current programme stays as it is — this doesn't rebuild it.")).toBeInTheDocument();
  });
});
