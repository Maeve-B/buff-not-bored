"use server";

/**
 * The app/server boundary for Strength's programme: which programme is
 * active (S-012), reads which session you last trained, and returns the
 * one due next (DECISIONS.md D-011).
 */

import { findLastLoggedStrengthExercises, findLastTrainedProgrammeSession, getActiveProgramme } from "@buff-not-bored/db";
import type { LastTimeOnExercise, PresetProgramme } from "@buff-not-bored/domain";
import { nextStrengthSessionId } from "@/lib/strength-service";

/** Your active programme — Preset Programme 1 until you accept a generated one (D-019). */
export async function loadActiveProgramme(): Promise<PresetProgramme> {
  return getActiveProgramme();
}

/** The id of the Strength session due next, or the first if you've never trained this programme. */
export async function loadNextStrengthSessionId(programme: PresetProgramme): Promise<string> {
  return nextStrengthSessionId(programme, await findLastTrainedProgrammeSession(programme.id));
}

/** What you did last time on each of the programme's exercises, for the "ready to go up" nudge (D-014). */
export async function loadLastTimeOnStrengthExercises(programme: PresetProgramme): Promise<Record<string, LastTimeOnExercise>> {
  const ids = [...new Set(programme.sessions.flatMap((session) => session.slots.map((slot) => slot.exerciseId)))];
  return findLastLoggedStrengthExercises(ids);
}
