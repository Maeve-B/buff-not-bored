/**
 * The thin application layer for Classic Strength — the same pattern as
 * lib/workout-service.ts (Circuit), talking to @buff-not-bored/domain and
 * reshaping its output, never deciding sets/targets/progression itself.
 */

import {
  applyLightDay,
  applyPainSwaps,
  applyStartingWeight,
  buildPresetStrengthSession,
  EXERCISES,
  findPresetSession,
  isSetLogged,
  nextPresetSession,
  painSwapsForSession,
  PRESET_PROGRAMME_1,
  presetSessionName,
  prescribeStrengthWeights,
  readinessFromLastTime,
  type JointStressTag,
  type LastTimeOnExercise,
  type PainSwap,
  type PresetProgramme,
  type PresetSession,
  type Readiness,
  startingWeightToRecord,
  type CurrentWeights,
  type StrengthExercise,
  type StrengthSession,
  type StrengthSet,
} from "@buff-not-bored/domain";
import type { CompletedStrengthWorkout, HistoryEntry } from "./types";

/**
 * Strength's fallback programme (spec §10.1, DECISIONS.md D-010, S-012):
 * used until your active programme loads from the server, and whenever
 * nothing has been accepted yet (lib/actions/strength-programme.ts's
 * `loadActiveProgramme`). The functions below all take the actual active
 * programme explicitly — never read this constant themselves — so Strength
 * keeps working for whichever programme you're actually on.
 */
export const STRENGTH_PROGRAMME = PRESET_PROGRAMME_1;

/** The programme's session with this id; an unknown id (say, from an older save, or a session from a programme you've since replaced) falls back to the first. */
export function strengthSessionPlan(programme: PresetProgramme, sessionId: string): PresetSession {
  return findPresetSession(programme, sessionId) ?? programme.sessions[0]!;
}

/** "Monday · Squat and push" — a session run as part of the programme's own rotation. */
export function strengthWorkoutName(programme: PresetProgramme, sessionId: string): string {
  return presetSessionName(strengthSessionPlan(programme, sessionId));
}

/** "Squat and push" — a session started on its own (the Workouts tab, S-023): no day, since you can do it any day. */
export function strengthStandaloneWorkoutName(programme: PresetProgramme, sessionId: string): string {
  return strengthSessionPlan(programme, sessionId).focus;
}

/** The session after this one in the rotation (D-011). */
export function nextStrengthSessionId(programme: PresetProgramme, sessionId: string | undefined): string {
  return nextPresetSession(programme, sessionId).id;
}

/** `plan`'s slots, after swapping out anything that stresses a reported pain region (S-018, §6.6) — unchanged if there's nothing to swap. */
export function painAdaptedPlan(plan: PresetSession, painRegions: JointStressTag[]): { plan: PresetSession; swaps: PainSwap[] } {
  if (painRegions.length === 0) return { plan, swaps: [] };
  const swaps = painSwapsForSession(plan, painRegions, EXERCISES);
  return { plan: applyPainSwaps(plan, swaps), swaps };
}

/**
 * The programme session you'd actually see today: lightened first (§6.6) if
 * `isLightDay`, then pain-swapped — in that order, so a light-day
 * substitution can never reintroduce a reported pain region unexplained.
 */
export function painAdaptedSessionPlan(
  programme: PresetProgramme,
  sessionId: string,
  isLightDay: boolean,
  painRegions: JointStressTag[],
): { plan: PresetSession; swaps: PainSwap[] } {
  const basePlan = strengthSessionPlan(programme, sessionId);
  return painAdaptedPlan(isLightDay ? applyLightDay(basePlan, EXERCISES) : basePlan, painRegions);
}

/** One of the programme's sessions, built and prescribed your weights — lightened (§6.6) then swapped for reported pain (S-018), in that order. */
export function buildStrengthSession(
  programme: PresetProgramme,
  sessionId: string,
  currentWeights: CurrentWeights = {},
  isLightDay = false,
  painRegions: JointStressTag[] = [],
): StrengthSession {
  const { plan } = painAdaptedSessionPlan(programme, sessionId, isLightDay, painRegions);
  return buildPresetStrengthSession(EXERCISES, plan, { currentWeights, isLightDay });
}


/** The session re-prescribed from your weights: everything if it hasn't started, only blank weights if it has (§3.3). */
export function prescribeSessionWeights(session: StrengthSession, currentWeights: CurrentWeights, started: boolean): StrengthSession {
  return prescribeStrengthWeights(session, currentWeights, started ? "blanks" : "all");
}

/**
 * After a set is logged: the first-use starting weight to record for that
 * exercise (if any), and the session with its remaining sets filled in.
 */
export function resolveStartingWeight(
  session: StrengthSession,
  exerciseId: string,
  currentWeights: CurrentWeights,
  loggedWeight: number | undefined,
): { weight: number; session: StrengthSession } | undefined {
  const exercise = session.exercises.find((se) => se.exercise.id === exerciseId)?.exercise;
  if (!exercise) return undefined;
  const weight = startingWeightToRecord(exercise, currentWeights, loggedWeight);
  return weight === undefined ? undefined : { weight, session: applyStartingWeight(session, exerciseId, weight) };
}

export interface StrengthSetLogInput {
  actualWeight?: number;
  actualReps?: number;
  actualDuration?: number;
}

function deriveSetCompleted(set: StrengthSet, input: StrengthSetLogInput): boolean {
  if (set.targetReps !== undefined && input.actualReps !== undefined) {
    return input.actualReps >= set.targetReps;
  }
  if (set.targetDuration !== undefined && input.actualDuration !== undefined) {
    return input.actualDuration >= set.targetDuration;
  }
  return true;
}

/** Returns a new StrengthSession with one set's logged performance recorded — immutable update, original session untouched. */
export function logStrengthSet(
  session: StrengthSession,
  exerciseId: string,
  setNumber: number,
  input: StrengthSetLogInput,
): StrengthSession {
  return {
    ...session,
    exercises: session.exercises.map((strengthExercise) => {
      if (strengthExercise.exercise.id !== exerciseId) return strengthExercise;
      return {
        ...strengthExercise,
        sets: strengthExercise.sets.map((set) => {
          if (set.setNumber !== setNumber) return set;
          return { ...set, ...input, completed: deriveSetCompleted(set, input) };
        }),
      };
    }),
  };
}

/**
 * For each Classic Strength exercise ever logged in this tab: whether it's
 * still ready to go up, the same "last time" check the overview's nudge
 * uses (`readinessFromLastTime`, D-014) — ready only if nothing's changed
 * since (so a weight you've already bumped doesn't keep reading as ready
 * here, same as it stops nudging on the overview). `currentWeights` is
 * what the nudge compares against; pass the same weights the Strength tab
 * itself is using.
 */
export function getLatestStrengthReadiness(
  history: CompletedStrengthWorkout[],
  currentWeights: CurrentWeights,
): { strengthExercise: StrengthExercise; readiness: Extract<Readiness, { kind: "ready" }> }[] {
  const seen = new Set<string>();
  const results: { strengthExercise: StrengthExercise; readiness: Extract<Readiness, { kind: "ready" }> }[] = [];
  // `history` is newest-first (the store prepends on completion) — keep the first (=latest) one seen per exercise id.
  // A light day never seeds a future nudge (§6.6), same exclusion as strength-store.ts's `lastTimeFrom`.
  for (const workout of history) {
    if (workout.session.isLightDay) continue;
    for (const strengthExercise of workout.session.exercises) {
      const exerciseId = strengthExercise.exercise.id;
      if (seen.has(exerciseId) || !strengthExercise.sets.some(isSetLogged)) continue;
      seen.add(exerciseId);

      const liveWeight = currentWeights[exerciseId];
      const current: StrengthExercise = {
        ...strengthExercise,
        recommendation: liveWeight !== undefined ? { baseWeight: liveWeight, adjustments: [], finalWeight: liveWeight } : undefined,
      };
      const last: LastTimeOnExercise = {
        workoutId: workout.id,
        dateIso: workout.dateIso,
        weight: strengthExercise.recommendation?.baseWeight,
        sets: strengthExercise.sets.map(({ actualReps, actualDuration, actualWeight }) => ({ actualReps, actualDuration, actualWeight })),
      };
      const readiness = readinessFromLastTime(current, last);
      if (readiness) results.push({ strengthExercise, readiness });
    }
  }
  return results;
}

export function toHistoryEntry(workout: CompletedStrengthWorkout): HistoryEntry {
  const completedWeights = workout.session.exercises
    .flatMap((exercise) => exercise.sets)
    .filter((set) => set.completed && set.actualWeight !== undefined)
    .map((set) => set.actualWeight!);
  return {
    id: workout.id,
    dateIso: workout.dateIso,
    workoutName: workout.workoutName,
    workoutType: workout.workoutType,
    durationMs: workout.durationMs,
    completedLabel: `${workout.setsCompleted}/${workout.totalSets} sets`,
    topWeightKg: completedWeights.length > 0 ? Math.max(...completedWeights) : undefined,
  };
}
