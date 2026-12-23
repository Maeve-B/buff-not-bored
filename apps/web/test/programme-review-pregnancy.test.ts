/**
 * The pregnancy/post-natal block on the review actions (2026-12-23, coordinator
 * relaying Maeve): nothing in the engine's rules or book material covers this
 * safely, so generating, swapping or accepting a programme must all refuse
 * while the profile says pregnant or post-natal, and work normally again the
 * moment it doesn't. No I/O of its own to test against, so `@buff-not-bored/db`
 * is mocked rather than hitting the real throwaway Postgres.
 */

import type { NeedsProfile } from "@buff-not-bored/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PREGNANCY_ADVICE } from "@/lib/needs-labels";

const getNeedsProfile = vi.fn<() => Promise<NeedsProfile | undefined>>();
vi.mock("@buff-not-bored/db", () => ({
  getNeedsProfile: () => getNeedsProfile(),
  acceptProgramme: vi.fn(async (programme: unknown) => programme),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { acceptGeneratedProgramme, generateProgrammeForReview, getSwapCandidatesForReview } from "@/lib/actions/programme-review";

const baseProfile: NeedsProfile = {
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
});

describe("Pregnancy/post-natal blocks the review actions (2026-12-23)", () => {
  it.each(["pregnant", "post_natal"] as const)("refuses to generate, swap or accept while pregnancyStatus is %s", async (pregnancyStatus) => {
    getNeedsProfile.mockResolvedValue({ ...baseProfile, pregnancyStatus });

    expect(await generateProgrammeForReview()).toEqual({ ok: false, error: PREGNANCY_ADVICE, pregnancyBlocked: true });
    expect(await getSwapCandidatesForReview("day-1", "some-exercise")).toEqual({ ok: false, error: PREGNANCY_ADVICE });
    expect(await acceptGeneratedProgramme()).toEqual({ ok: false, error: PREGNANCY_ADVICE });
  });

  it("generates normally once pregnancyStatus is changed back to none", async () => {
    getNeedsProfile.mockResolvedValue({ ...baseProfile, pregnancyStatus: "none" });
    const result = await generateProgrammeForReview();
    expect(result.ok).toBe(true);
  });

  it("generates normally when pregnancyStatus was never answered", async () => {
    getNeedsProfile.mockResolvedValue({ ...baseProfile });
    const result = await generateProgrammeForReview();
    expect(result.ok).toBe(true);
  });
});
