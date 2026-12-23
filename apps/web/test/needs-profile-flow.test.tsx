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
  recommendSessionLength: vi.fn(async () => ({ minutes: 60, reason: "Your longest planned session comes to about 60 minutes." })),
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

  it("opens already on your saved answers, each editable on its own, not a step-by-step walk (2026-12-22, Maeve: 'should open on the saved answers, each editable on its own')", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue(savedProfile);
    const user = userEvent.setup();
    render(await NeedsPage());

    // Every fitness-profile answer already shows, with its own Change — no "Question 1 of 9" walk.
    expect(screen.queryByText(/Question \d+ of \d+/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Not now" })).not.toBeInTheDocument(); // a short, one-sitting edit
    expect(screen.getByText("2 to 12 months")).toBeInTheDocument();
    expect(screen.getByText("Dumbbells, Bench")).toBeInTheDocument();
    expect(screen.getByText("Knee")).toBeInTheDocument();
    // Never the programme questions — those aren't part of the fitness profile.
    expect(screen.queryByText(/What's your main goal right now\?/)).not.toBeInTheDocument();
    expect(screen.queryByText(/days a week/i)).not.toBeInTheDocument();

    // Changing one answer only reopens that question, inline.
    await user.click(screen.getAllByRole("button", { name: "Change" })[4]!); // trainingDuration (after name/age/gender/pregnancyStatus)
    expect(screen.getByText(/How long have you been training regularly\?/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "A year or more" }));
    expect(screen.getByText("A year or more")).toBeInTheDocument(); // back on the review list, updated

    await user.click(screen.getByRole("button", { name: "Save" }));
    // Only ever the fitness-profile answers — never your current programme's goal, emphasis, days
    // or session length, so a programme change made elsewhere (another tab) can't be reverted by
    // this screen; finishConversation itself fills those back in fresh from the live saved profile.
    expect(finishConversation).toHaveBeenCalledWith(
      expect.objectContaining({
        trainingDuration: "over_a_year",
        equipment: ["dumbbells", "bench"],
        limitations: ["knee"],
      }),
      expect.anything(),
    );
    expect(finishConversation).toHaveBeenCalledWith(expect.not.objectContaining({ goal: expect.anything() }), expect.anything());
    expect(finishConversation).toHaveBeenCalledWith(expect.not.objectContaining({ daysPerWeek: expect.anything() }), expect.anything());
    expect(await screen.findByText("Saved to your fitness profile.")).toBeInTheDocument();
    expect(screen.getByText("Your current programme stays as it is — this doesn't rebuild it.")).toBeInTheDocument();
  });

  it("doesn't show 'Nearly done' or a 'Save' button until you've actually changed something (2026-12-22, coordinator)", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue(savedProfile);
    const user = userEvent.setup();
    render(await NeedsPage());

    expect(screen.queryByText("Nearly done")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();

    // Changing an answer back to what it already was still counts as nothing changed.
    await user.click(screen.getAllByRole("button", { name: "Change" })[4]!); // trainingDuration
    await user.click(screen.getByRole("button", { name: "2 to 12 months" }));
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();

    // Changing it to something new shows Save.
    await user.click(screen.getAllByRole("button", { name: "Change" })[4]!); // trainingDuration
    await user.click(screen.getByRole("button", { name: "A year or more" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("opens 'where do you train?' already mapped to the closest choice, without losing your existing equipment (2026-12-23)", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue({ ...savedProfile, equipment: ["cable", "machine", "dumbbells"] });
    const user = userEvent.setup();
    render(await NeedsPage());

    await user.click(screen.getAllByRole("button", { name: "Change" })[7]!); // equipment
    expect(screen.getByRole("button", { name: "Gym" })).toHaveAttribute("aria-pressed", "true");

    // Re-tapping Gym (same as any other single-choice question) keeps every equipment item, not just a fresh list.
    await user.click(screen.getByRole("button", { name: "Gym" }));
    expect(screen.getByText("Gym (fully equipped)")).toBeInTheDocument();
  });

  it("opens the home equipment checklist with your existing items already ticked, squat rack meaning rack and barbell", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue({ ...savedProfile, equipment: ["rack", "barbell", "dumbbells", "bodyweight"] });
    const user = userEvent.setup();
    render(await NeedsPage());

    await user.click(screen.getAllByRole("button", { name: "Change" })[7]!); // equipment
    expect(screen.getByRole("checkbox", { name: "Squat rack" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Dumbbells" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Kettlebell" })).not.toBeChecked();
  });

  it("doesn't drop a barbell you have with no rack, just confirming the checklist as-is (/code-review, 2026-12-23)", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue({ ...savedProfile, equipment: ["barbell", "dumbbells", "bodyweight"] });
    const user = userEvent.setup();
    render(await NeedsPage());

    await user.click(screen.getAllByRole("button", { name: "Change" })[7]!); // equipment
    expect(screen.getByRole("checkbox", { name: "Squat rack" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Barbell" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText(/Barbell/)).toBeInTheDocument(); // still on the summary line, not silently dropped
  });

  it("doesn't drop a rack you have with no separate barbell on file, just confirming the checklist as-is (/code-review, 2026-12-23)", async () => {
    vi.mocked(loadNeedsProfile).mockResolvedValue({ ...savedProfile, equipment: ["rack", "dumbbells", "bodyweight"] });
    const user = userEvent.setup();
    render(await NeedsPage());

    await user.click(screen.getAllByRole("button", { name: "Change" })[7]!); // equipment
    expect(screen.getByRole("checkbox", { name: "Squat rack" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText(/Squat rack/)).toBeInTheDocument(); // still on the summary line, not silently dropped
  });
});
