"use server";

/**
 * The app/server boundary for reviewing a generated programme before it
 * becomes yours (S-013). The AI/engine only interprets intent; this just
 * translates between your saved needs profile, the generator, and storage
 * (CLAUDE.md rule 2) — no training logic lives here.
 */

import { acceptProgramme, getNeedsProfile } from "@buff-not-bored/db";
import { checkProgramme, EXERCISES, generateProgramme, type PresetProgramme } from "@buff-not-bored/domain";
import { revalidatePath } from "next/cache";

type ReviewResult = { ok: true; programme: PresetProgramme } | { ok: false; error: string };

/** Generates a programme from your saved needs profile. Deterministic: the same profile always gives the same programme (S-011), so "regenerate" re-runs this and gets the same result unless your profile changed. */
export async function generateProgrammeForReview(): Promise<ReviewResult> {
  const profile = await getNeedsProfile();
  if (!profile) return { ok: false, error: "Your training needs aren't saved yet." };
  return { ok: true, programme: generateProgramme(profile, EXERCISES) };
}

/**
 * Accepts a programme as yours — replaces whatever programme was active before (D-019).
 * Re-derives the programme from your saved profile server-side rather than trusting
 * whatever the caller sends, and re-checks it against the §6.4 rule checker, so the
 * engine — not the client — decides what you end up training (CLAUDE.md rule 2).
 */
export async function acceptGeneratedProgramme(): Promise<ReviewResult> {
  const profile = await getNeedsProfile();
  if (!profile) return { ok: false, error: "Your training needs aren't saved yet." };

  const programme = generateProgramme(profile, EXERCISES);
  const result = checkProgramme(programme, EXERCISES, profile);
  if (!result.passed) return { ok: false, error: "This programme didn't pass the rule checker. Try again, or review your training needs." };

  await acceptProgramme(programme);
  revalidatePath("/strength");
  revalidatePath("/programme/review");
  return { ok: true, programme };
}
