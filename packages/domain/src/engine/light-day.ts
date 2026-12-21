/**
 * Light day (spec §6.6): each exercise becomes its light alternative where
 * the library has one; otherwise it keeps the same exercise with one fewer
 * set (D-016's documented fallback). A pure transform over a `PresetSession`
 * — it runs before `buildPresetStrengthSession`, so the builder itself
 * never needs to know about light days; it just builds whatever
 * `PresetSession` it's given.
 */

import type { Exercise } from "../entities/exercise.js";
import type { PresetSession, PresetSlot } from "../entities/preset-programme.js";

/** A light alternative is only usable if it's prescribed the same way (reps or seconds) as the slot already is — a duration-only alternative can't fill a reps-counted slot, and vice versa. */
function fitsSlotShape(slot: PresetSlot, exercise: Exercise): boolean {
  return (slot.seconds !== undefined) === (exercise.prescribedDuration !== undefined);
}

/** The first listed alternative that fits the slot's shape — the list is ranked, not just a single candidate. */
function findFittingAlternative(slot: PresetSlot, exercise: Exercise, byId: Map<string, Exercise>): Exercise | undefined {
  for (const alternativeId of exercise.lightAlternativeIds) {
    const alternative = byId.get(alternativeId);
    if (alternative && fitsSlotShape(slot, alternative)) return alternative;
  }
  return undefined;
}

function lightenSlot(slot: PresetSlot, byId: Map<string, Exercise>): PresetSlot {
  const exercise = byId.get(slot.exerciseId);
  const alternative = exercise && findFittingAlternative(slot, exercise, byId);

  if (alternative) {
    return { ...slot, exerciseId: alternative.id };
  }
  return { ...slot, sets: Math.max(1, slot.sets - 1) };
}

/** The session's light-day version (§6.6) — same slot order and superset pairings, just lighter. */
export function applyLightDay(session: PresetSession, library: Exercise[]): PresetSession {
  const byId = new Map(library.map((exercise) => [exercise.id, exercise]));
  return { ...session, slots: session.slots.map((slot) => lightenSlot(slot, byId)) };
}
