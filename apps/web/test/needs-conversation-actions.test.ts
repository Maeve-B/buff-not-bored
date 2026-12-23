/**
 * `finishConversation` itself (not the component, which the other
 * needs-conversation/needs-profile test files mock wholesale). Focused on
 * the 2026-12-23 /code-review fix: "build a new programme" seeds `answers`
 * with the whole saved profile at page load (so its own unasked questions
 * have something to show), and without filtering by `universe`, that stale
 * seed could win over a fresh profile edit made elsewhere while the run sat
 * open — silently reverting it. `@buff-not-bored/db` is mocked; no I/O of
 * its own to test against the real throwaway Postgres.
 */

import { profileAnswersOnly, programmeUniverse, STEP_IDS, type NeedsProfile } from "@buff-not-bored/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getNeedsProfile = vi.fn<() => Promise<NeedsProfile | undefined>>();
const saveNeedsProfile = vi.fn(async (profile: NeedsProfile) => ({ ...profile, confirmedAt: "2026-12-23T00:00:00.000Z" }));
vi.mock("@buff-not-bored/db", () => ({
  getNeedsProfile: () => getNeedsProfile(),
  saveNeedsProfile: (profile: NeedsProfile) => saveNeedsProfile(profile),
  getNeedsConversationDraft: vi.fn(async () => undefined),
  saveNeedsConversationDraft: vi.fn(async () => undefined),
  clearNeedsConversationDraft: vi.fn(async () => undefined),
}));

import { finishConversation, recommendSessionLength } from "@/lib/actions/needs-conversation";

const savedProfile: NeedsProfile = {
  goal: "strength",
  trainingDuration: "over_a_year",
  trainingKind: "free_weights",
  techniqueConfidence: "confident",
  daysPerWeek: 3,
  preferredDays: [1, 3, 5],
  sessionMinutes: 45,
  equipment: ["barbell", "dumbbells"],
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

beforeEach(() => {
  getNeedsProfile.mockReset();
  saveNeedsProfile.mockClear();
});

describe("finishConversation (2026-12-23, /code-review)", () => {
  it("doesn't let a stale seeded answer from a profile-only field win over a fresher saved profile, when that field was never asked this run", async () => {
    // "Build a new programme" seeds every profile field from the profile it loaded at page
    // open — here, equipment: ["barbell", "dumbbells"] — then the profile changes elsewhere
    // (equipment: ["barbell"] only) before this run finishes.
    const seeded = profileAnswersOnly(savedProfile);
    const universe = programmeUniverse(savedProfile);
    getNeedsProfile.mockResolvedValue({ ...savedProfile, equipment: ["barbell"] });

    await finishConversation({ ...seeded, goal: "hypertrophy", daysPerWeek: 2, preferredDays: [], sessionMinutes: 30 }, universe);

    expect(saveNeedsProfile).toHaveBeenCalledWith(expect.objectContaining({ equipment: ["barbell"] }));
  });

  it("still saves an answer this run genuinely asked, even if it matches what the profile already had seeded", async () => {
    const universe: readonly (typeof STEP_IDS)[number][] = ["goal", "daysPerWeek", "sessionMinutes", "summary"];
    getNeedsProfile.mockResolvedValue(savedProfile);

    await finishConversation({ goal: "general_fitness", daysPerWeek: 4, preferredDays: [1, 2, 4, 6], sessionMinutes: 60 }, universe);

    expect(saveNeedsProfile).toHaveBeenCalledWith(expect.objectContaining({ goal: "general_fitness", daysPerWeek: 4, sessionMinutes: 60 }));
  });

  it("falls back to every field in answers when no universe is given (full onboarding/Settings runs)", async () => {
    getNeedsProfile.mockResolvedValue(undefined);
    await finishConversation({ ...savedProfile });
    expect(saveNeedsProfile).toHaveBeenCalledWith(expect.objectContaining({ goal: "strength", equipment: ["barbell", "dumbbells"] }));
  });

  it("still saves preferredDays when daysPerWeek is in the universe, even though they're one combined question now (2026-12-23)", async () => {
    const universe: readonly (typeof STEP_IDS)[number][] = ["goal", "daysPerWeek", "sessionMinutes", "summary"];
    getNeedsProfile.mockResolvedValue(savedProfile);

    await finishConversation({ goal: "general_fitness", daysPerWeek: 4, preferredDays: [1, 2, 4, 6], sessionMinutes: 60 }, universe);

    expect(saveNeedsProfile).toHaveBeenCalledWith(expect.objectContaining({ preferredDays: [1, 2, 4, 6] }));
  });
});

describe("recommendSessionLength (/code-review, 2026-12-23)", () => {
  it("won't generate anything to derive a recommendation from while pregnant or post-natal", async () => {
    const result = await recommendSessionLength({ ...savedProfile, pregnancyStatus: "pregnant" });
    expect(result).toEqual({ error: expect.stringContaining("not generating") });
  });

  it("otherwise works one out from the answers so far", async () => {
    const result = await recommendSessionLength(savedProfile);
    expect(result).toEqual(expect.objectContaining({ minutes: expect.any(Number), reason: expect.any(String) }));
  });
});
