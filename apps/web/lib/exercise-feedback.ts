/**
 * Per-exercise set feedback, remembered across sessions (S-019, spec §6.6,
 * §7.3) so a repeated-failure check-in can look back at your last two
 * sessions on an exercise. Stored per-device in localStorage, not the
 * database — best-effort, like the rest of this file's pattern: localStorage
 * can be unavailable (SSR, private browsing) and must never throw into the
 * caller. Real set-level feedback (spec §7.1's "feedback" field, alongside
 * `WorkoutSet.actualWeight`/`actualReps`) and the UI to capture it per set
 * are a bigger, still-undesigned piece (CLAUDE.md's "set logging" design-
 * first screen) — this is the barebones version: one feedback value per
 * exercise per session, kept locally until a real schema and design exist.
 */

import type { Feedback } from "@buff-not-bored/domain";

const KEY_PREFIX = "buff-not-bored:exercise-feedback:";
/** Only the last two sessions' feedback matter (hasConsecutiveHardFeedback looks no further back). */
const KEPT = 2;

function key(exerciseId: string): string {
  return `${KEY_PREFIX}${exerciseId}`;
}

/** This exercise's feedback history, oldest first — empty if none recorded, or if localStorage can't be read. */
export function getRecentExerciseFeedback(exerciseId: string): Feedback[] {
  try {
    const raw = localStorage.getItem(key(exerciseId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Appends this session's feedback for the exercise, keeping only the most recent two. */
export function recordExerciseFeedback(exerciseId: string, feedback: Feedback): void {
  try {
    const history = [...getRecentExerciseFeedback(exerciseId), feedback].slice(-KEPT);
    localStorage.setItem(key(exerciseId), JSON.stringify(history));
  } catch {
    // Best-effort — never block or throw for the caller.
  }
}

/** Clears the history once you've made a hold/reduce/swap choice (S-019), so it doesn't immediately prompt again next time. */
export function clearExerciseFeedback(exerciseId: string): void {
  try {
    localStorage.removeItem(key(exerciseId));
  } catch {
    // Best-effort — never block or throw for the caller.
  }
}
