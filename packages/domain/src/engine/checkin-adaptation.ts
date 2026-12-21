/**
 * Adapting today's session from the pre-session check-in (S-018, spec §6.6,
 * §4.1, §3.3): the conversation only asks and explains — this is where the
 * engine decides. Today's session only; your programme never changes
 * without you (D-019).
 *
 * Two separate things, both read straight off a `CheckIn`:
 *  - A poor check-in (bad sleep, low energy, or very sore) *offers* a light
 *    day — it's a suggestion for the overview screen to show, never applied
 *    on its own (§3.3: no prescribed load, and no exercise, changes
 *    automatically).
 *  - Pain in a region swaps any slot that stresses it to a valid
 *    alternative immediately, before you start, with the reason given —
 *    reusing the same swap-group-then-movement-pattern vocabulary as the
 *    light-day and "swap before accepting" (S-014) features.
 */

import type { Exercise } from "../entities/exercise.js";
import type { PresetSession, PresetSlot } from "../entities/preset-programme.js";
import type { CheckIn } from "../entities/check-in.js";

/** A poor-enough check-in to offer a light day — never applied automatically, only offered. */
export function offersLightDay(checkIn: Pick<CheckIn, "sleep" | "energy" | "soreness">): boolean {
  return checkIn.sleep === "poor" || checkIn.energy === "low" || checkIn.soreness === "very";
}

export interface PainSwap {
  fromExerciseId: string;
  toExerciseId: string;
  /** Plain-language reason, shown next to the swapped exercise. */
  reason: string;
}

function byId(library: Exercise[]): Map<string, Exercise> {
  return new Map(library.map((exercise) => [exercise.id, exercise]));
}

/**
 * Swaps for every slot in `session` that stresses a region you reported
 * pain in — same candidate sourcing as S-014 (swap group first, falling
 * back to movement pattern), filtered to alternatives that don't themselves
 * stress one of your regions. A slot with no eligible alternative is left
 * as-is rather than forced into an unsuitable swap.
 */
export function painSwapsForSession(session: PresetSession, painRegions: CheckIn["painRegions"], library: Exercise[]): PainSwap[] {
  if (painRegions.length === 0) return [];

  const exercisesById = byId(library);
  const usedInSession = new Set(session.slots.map((slot) => slot.exerciseId));
  const swaps: PainSwap[] = [];

  for (const slot of session.slots) {
    const exercise = exercisesById.get(slot.exerciseId);
    if (!exercise) continue;
    const stressesReportedRegion = exercise.jointStressTags.some((tag) => painRegions.includes(tag));
    if (!stressesReportedRegion) continue;

    // A candidate must be counted the same way as the slot it'd fill (reps vs. seconds) — a slot's
    // range in PresetSlot is fixed to one or the other (preset-programme.ts), so a swap can only go
    // to an exercise prescribed the same way (strength-builder.ts's buildPresetStrengthSession).
    const countsLikeSlot = (c: Exercise) => (slot.seconds !== undefined) === (c.prescribedDuration !== undefined);

    const eligible = (c: Exercise) =>
      c.active && c.id !== exercise.id && !usedInSession.has(c.id) && countsLikeSlot(c) && !c.jointStressTags.some((tag) => painRegions.includes(tag));

    const sameGroup = exercise.swapGroup ? library.filter((c) => c.swapGroup === exercise.swapGroup && eligible(c)) : [];
    const candidate = sameGroup[0] ?? library.find((c) => c.movementPattern === exercise.movementPattern && eligible(c));
    if (!candidate) continue;

    usedInSession.add(candidate.id);
    swaps.push({ fromExerciseId: exercise.id, toExerciseId: candidate.id, reason: "Swapped — avoids your reported pain." });
  }

  return swaps;
}

/** Applies pre-computed pain swaps to a session's slots. Keeps everything else about the slot (sets, reps/seconds, superset) unchanged. */
export function applyPainSwaps(session: PresetSession, swaps: PainSwap[]): PresetSession {
  if (swaps.length === 0) return session;
  const toId = new Map(swaps.map((swap) => [swap.fromExerciseId, swap.toExerciseId]));
  const slots: PresetSlot[] = session.slots.map((slot) => {
    const newExerciseId = toId.get(slot.exerciseId);
    return newExerciseId ? { ...slot, exerciseId: newExerciseId } : slot;
  });
  return { ...session, slots };
}

/** Whether any of today's pain regions also showed up in a recent check-in — spec §6.6's "reported repeatedly". */
export function painReportedRepeatedly(painRegions: CheckIn["painRegions"], recentPainRegions: readonly CheckIn["painRegions"][]): boolean {
  if (painRegions.length === 0) return false;
  return recentPainRegions.some((previous) => previous.some((tag) => painRegions.includes(tag)));
}
