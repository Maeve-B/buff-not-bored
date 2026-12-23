"use server";

/**
 * The app/server boundary for reviewing a generated programme before it
 * becomes yours (S-013). The AI/engine only interprets intent; this just
 * translates between your saved needs profile, the generator, and storage
 * (CLAUDE.md rule 2) — no training logic lives here.
 */

import { acceptProgramme, getNeedsProfile } from "@buff-not-bored/db";
import { checkProgramme, EXERCISES, generateProgramme, getSwapCandidates, swapProgrammeSlot, type NeedsProfile, type PresetProgramme } from "@buff-not-bored/domain";
import { revalidatePath } from "next/cache";
import { PREGNANCY_ADVICE } from "@/lib/needs-labels";

type ReviewResult = { ok: true; programme: PresetProgramme } | { ok: false; error: string };

/**
 * Pregnant or post-natal (2026-12-23, coordinator relaying Maeve): recorded
 * on the profile, never acted on here — nothing in the engine's rules or
 * book material covers this safely, so we point to a doctor or a qualified
 * pre/post-natal trainer instead of generating. Changing the answer back
 * lifts this on its own, since it's checked fresh every time.
 */
export function pregnancyBlocks(profile: NeedsProfile): string | undefined {
  return profile.pregnancyStatus === "pregnant" || profile.pregnancyStatus === "post_natal" ? PREGNANCY_ADVICE : undefined;
}

/**
 * One slot you've swapped on the review screen (S-014), before accepting.
 * The screen only sends which exercise you picked — `swapProgrammeSlot`
 * below decides whether that pick is actually valid, never the client
 * (CLAUDE.md rule 2).
 */
export interface SlotSwap {
  sessionId: string;
  exerciseId: string;
  newExerciseId: string;
}

/** Applies swaps in order against a freshly generated programme. Each one is re-checked by `swapProgrammeSlot` as it's applied — never trusted as given (CLAUDE.md rule 2). */
function applySwaps(programme: PresetProgramme, swaps: SlotSwap[], constraints: Parameters<typeof swapProgrammeSlot>[5]): { ok: true; programme: PresetProgramme } | { ok: false; error: string } {
  let current = programme;
  for (const swap of swaps) {
    const swapped = swapProgrammeSlot(current, swap.sessionId, swap.exerciseId, swap.newExerciseId, EXERCISES, constraints);
    if (!swapped.ok) return { ok: false, error: swapped.error ?? "One of your swaps is no longer valid. Try reviewing again." };
    current = swapped.programme;
  }
  return { ok: true, programme: current };
}

/** Generates a programme from your saved needs profile. Deterministic: the same profile always gives the same programme (S-011), so "regenerate" re-runs this and gets the same result unless your profile changed. */
export async function generateProgrammeForReview(): Promise<ReviewResult> {
  const profile = await getNeedsProfile();
  if (!profile) return { ok: false, error: "Your training needs aren't saved yet." };
  const blocked = pregnancyBlocks(profile);
  if (blocked) return { ok: false, error: blocked };
  return { ok: true, programme: generateProgramme(profile, EXERCISES) };
}

type SwapCandidate = { id: string; name: string };
type SwapCandidatesResult = { ok: true; candidates: SwapCandidate[] } | { ok: false; error: string };

/**
 * Valid alternatives for one slot in a freshly generated programme, for the
 * "Swap" picker on the review screen (S-014). `otherSwaps` are any swaps
 * you've already made on *other* slots in this same review session — they
 * get applied first, so an exercise you've already picked elsewhere in the
 * session is correctly excluded here too, not just at Accept time.
 */
export async function getSwapCandidatesForReview(sessionId: string, exerciseId: string, otherSwaps: SlotSwap[] = []): Promise<SwapCandidatesResult> {
  const profile = await getNeedsProfile();
  if (!profile) return { ok: false, error: "Your training needs aren't saved yet." };
  const blocked = pregnancyBlocks(profile);
  if (blocked) return { ok: false, error: blocked };

  const base = generateProgramme(profile, EXERCISES);
  const applied = applySwaps(base, otherSwaps, profile);
  if (!applied.ok) return { ok: false, error: applied.error };

  const candidates = getSwapCandidates(applied.programme, sessionId, exerciseId, EXERCISES, profile);
  return { ok: true, candidates: candidates.map((exercise) => ({ id: exercise.id, name: exercise.name })) };
}

/**
 * Accepts a programme as yours — replaces whatever programme was active before (D-019).
 * Re-derives the programme from your saved profile server-side rather than trusting
 * whatever the caller sends, then applies any slot swaps you made on the review screen
 * (S-014) — each one re-checked against `getSwapCandidates` here, not trusted as given —
 * and re-checks the result against the §6.4 rule checker, so the engine, not the client,
 * decides what you end up training (CLAUDE.md rule 2).
 */
export async function acceptGeneratedProgramme(swaps: SlotSwap[] = []): Promise<ReviewResult> {
  const profile = await getNeedsProfile();
  if (!profile) return { ok: false, error: "Your training needs aren't saved yet." };
  const blocked = pregnancyBlocks(profile);
  if (blocked) return { ok: false, error: blocked };

  const base = generateProgramme(profile, EXERCISES);
  const applied = applySwaps(base, swaps, profile);
  if (!applied.ok) return { ok: false, error: applied.error };
  const programme = applied.programme;

  const result = checkProgramme(programme, EXERCISES, profile);
  if (!result.passed) return { ok: false, error: "This programme didn't pass the rule checker. Try again, or review your training needs." };

  await acceptProgramme(programme);
  revalidatePath("/strength");
  revalidatePath("/programme/review");
  return { ok: true, programme };
}
