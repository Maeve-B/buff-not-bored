"use server";

/**
 * The app/server boundary for Strength's programme: which programme is
 * active (S-012), reads which session you last trained, and returns the
 * one due next (DECISIONS.md D-011).
 */

import { findLastLoggedStrengthExercises, findLastTrainedProgrammeSession, getActiveProgramme, getRecentCheckIns } from "@buff-not-bored/db";
import { offersLightDay, painReportedRepeatedly, type JointStressTag, type LastTimeOnExercise, type PresetProgramme } from "@buff-not-bored/domain";
import { nextStrengthSessionId } from "@/lib/strength-service";
import { loadTodayCheckIn, localTodayIso } from "./check-in";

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

export interface CheckInAdaptation {
  /** Today's check-in looked poor enough to offer a light day (§6.6) — never applied on its own. */
  offerLightDay: boolean;
  /** Regions you reported pain in today, for swapping stressful slots out of today's session (§6.6). */
  painRegions: JointStressTag[];
  /** A region reported today also showed up recently — worth suggesting seeing a professional (§6.6). The app never diagnoses. */
  suggestProfessional: boolean;
}

const NO_ADAPTATION: CheckInAdaptation = { offerLightDay: false, painRegions: [], suggestProfessional: false };

/** Today's check-in, turned into what Strength should adapt (S-018) — the conversation only asks; this is the engine deciding (§4.1). */
export async function loadCheckInAdaptation(): Promise<CheckInAdaptation> {
  const checkIn = await loadTodayCheckIn();
  if (!checkIn || checkIn.skipped) return NO_ADAPTATION;

  const suggestProfessional =
    checkIn.painRegions.length > 0 &&
    painReportedRepeatedly(checkIn.painRegions, (await getRecentCheckIns(await localTodayIso(), 2)).map((c) => c.painRegions));

  return { offerLightDay: offersLightDay(checkIn), painRegions: checkIn.painRegions, suggestProfessional };
}
