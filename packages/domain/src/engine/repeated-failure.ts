/**
 * Repeated failure (S-019, spec §6.6, §7.3): "if an exercise is 'Failed' or
 * 'Too hard' in 2 consecutive sessions, suggest hold, reduce or swap, and the
 * user chooses." Pure decision logic only — where the feedback history
 * comes from, and what each choice actually does (a UI/application concern),
 * are outside this module.
 *
 * Deliberately not the same thing as the progression nudge (§7.4,
 * `progression-engine.ts`): that's a two-good-sessions trigger towards
 * *more* load; this is a two-hard-sessions trigger towards *relief*. They
 * share the "two consecutive sessions" shape and the `Feedback` vocabulary,
 * nothing else — never change a prescribed load automatically either way
 * (spec §3.3): this only says whether to ask, never what the answer is.
 */

import type { Feedback } from "./progression-engine.js";

/** The two feedback labels spec §6.6 names as "repeated failure" — either one, or a mix of both, across the two sessions counts. */
const HARD_FEEDBACK: ReadonlySet<Feedback> = new Set(["too_hard", "failed"]);

export const REPEATED_FAILURE_CHOICES = ["hold", "reduce", "swap"] as const;
export type RepeatedFailureChoice = (typeof REPEATED_FAILURE_CHOICES)[number];

/**
 * True once the two most recent non-light sessions' feedback for an
 * exercise were both "too hard" or "failed" (spec §6.6) — `recent` is this
 * exercise's feedback history, oldest first; only its last two entries
 * matter. Fewer than two sessions logged is never a trigger.
 */
export function hasConsecutiveHardFeedback(recent: readonly Feedback[]): boolean {
  if (recent.length < 2) return false;
  const lastTwo = recent.slice(-2);
  return lastTwo.every((feedback) => HARD_FEEDBACK.has(feedback));
}
