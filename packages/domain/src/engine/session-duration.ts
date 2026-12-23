/**
 * How long a session (or a whole programme's longest session) actually
 * takes, estimated from the engine's own numbers — each slot's sets, its
 * reps/seconds, and the recommended rest between sets for a compound vs
 * isolation exercise (§6.3) — never a flat per-set guess. Shared by the
 * Workouts tab's card estimates (apps/web) and `recommendSessionMinutes`
 * below, so there's one estimate, not two that could drift apart.
 */

import type { Exercise } from "../entities/exercise.js";
import { SESSION_MINUTE_CHOICES, type NeedsAnswers } from "../entities/needs-conversation.js";
import type { NeedsProfile } from "../entities/needs-profile.js";
import { recommendedRestSeconds, type PresetSlot } from "../entities/preset-programme.js";
import { generateProgramme } from "./programme-generator.js";

/** The one number here the engine doesn't already supply — a plain, documented guess at a rep's own tempo. */
const ESTIMATED_SECONDS_PER_REP = 3;

function midpoint(range: { min: number; max: number }): number {
  return (range.min + range.max) / 2;
}

/** Rest is only between sets, so a 3-set exercise rests twice, not three times (no rest after its own last set). */
export function estimatedSlotSeconds(slot: PresetSlot, exercise: Exercise): number {
  const restSeconds = midpoint(recommendedRestSeconds(exercise.exerciseClass));
  const workSeconds = slot.seconds ? midpoint(slot.seconds) : midpoint(slot.reps!) * ESTIMATED_SECONDS_PER_REP;
  return slot.sets * workSeconds + Math.max(slot.sets - 1, 0) * restSeconds;
}

export interface SessionMinutesRecommendation {
  minutes: (typeof SESSION_MINUTE_CHOICES)[number];
  reason: string;
}

/**
 * `estimatedSlotSeconds` only counts working-set time and the rest between
 * a single exercise's own sets — it has no notion of moving to the next
 * exercise (walking over, loading different plates, finding the next
 * machine). The Workouts tab's cards accept that as a rough floor; a
 * recommendation that states a number in minutes needs it to be closer to
 * a real session, so this flat allowance is added per gap *between*
 * exercises here only (2026-12-23, coordinator review; off-by-one fixed by
 * `/code-review` the same day — a 5-exercise session has 4 gaps, not 5) —
 * it doesn't touch `estimatedSlotSeconds` itself, so the Workouts tab's own
 * numbers, already shown to Maeve, don't change.
 */
const TRANSITION_SECONDS_PER_EXERCISE = 60;

/**
 * "Recommend one for me" (2026-12-23, coordinator relaying a red post-it):
 * derived from the engine, not a new rule — generates the programme your
 * other answers (goal, experience, equipment, days a week, emphasis, ...)
 * would actually give you, estimates every session with the same numbers
 * the Workouts tab's cards use (plus a flat transition allowance between
 * exercises, see `TRANSITION_SECONDS_PER_EXERCISE`), and picks the
 * shortest offered length that covers your longest planned session in
 * full. If none of the offered lengths are long enough, recommends the
 * longest one rather than refusing to answer — the actual session still
 * runs a bit over on that day, same as it would if you'd picked the
 * longest length yourself.
 *
 * `sessionMinutes` itself is never read by `generateProgramme`, so any
 * placeholder value works for this call — the real answer you give
 * afterwards is what actually gets saved. Takes the conversation's own
 * `answers` so far (asked after everything else it depends on — goal,
 * experience, equipment, limitations, emphasis, days a week — so those
 * are already there by the time this is asked); a field this needs that
 * somehow isn't answered yet is treated as `generateProgramme` already
 * treats a missing one, since this is exactly the profile it would build
 * the programme from.
 */
export function recommendSessionMinutes(answers: NeedsAnswers, library: Exercise[]): SessionMinutesRecommendation {
  const profile = { ...answers, sessionMinutes: SESSION_MINUTE_CHOICES[0], source: "form" } as NeedsProfile;
  const programme = generateProgramme(profile, library);
  const byId = new Map(library.map((exercise) => [exercise.id, exercise]));
  const longestSessionSeconds = Math.max(
    0,
    ...programme.sessions.map((session) => {
      const slotSeconds = session.slots.reduce((total, slot) => total + estimatedSlotSeconds(slot, byId.get(slot.exerciseId)!), 0);
      return slotSeconds + Math.max(session.slots.length - 1, 0) * TRANSITION_SECONDS_PER_EXERCISE;
    }),
  );
  const longestSessionMinutes = Math.round(longestSessionSeconds / 60);
  const fitting = SESSION_MINUTE_CHOICES.find((choice) => choice >= longestSessionMinutes);
  const minutes = fitting ?? SESSION_MINUTE_CHOICES.at(-1)!;
  return {
    minutes,
    reason: `Your longest planned session, including moving between exercises, comes to about ${longestSessionMinutes} minutes.`,
  };
}
