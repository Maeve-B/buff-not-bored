/**
 * Swapping one slot in a `PresetProgramme` before you accept it (S-014,
 * §9.2, §6.4). Distinct from `refresh-engine.ts`'s "I'm bored" swap, which
 * operates on an already-built `WorkoutSession`/`PlannedExercise` and
 * scores candidates by programme group and primary-muscle overlap — this
 * one works on the unbuilt preset/generated `PresetProgramme` shape a
 * review screen holds before it exists as a real session.
 *
 * Candidates come from the same `swapGroup` first (equivalent-stimulus
 * alternatives, entities/exercise.ts), falling back to the same
 * `movementPattern` when the exercise has no swap group at all — then
 * filtered by `isEligible` (equipment, limitations, explicit avoids) and
 * by "not already used elsewhere in this session". Deterministic:
 * candidates are always returned in library order, never randomised.
 */

import type { Exercise } from "../entities/exercise.js";
import type { PresetProgramme, PresetSlot } from "../entities/preset-programme.js";
import { isEligible, type ProgrammeCheckConstraints } from "./programme-checker.js";

function byId(library: Exercise[]): Map<string, Exercise> {
  return new Map(library.map((exercise) => [exercise.id, exercise]));
}

/**
 * Valid alternatives for one slot, identified by `exerciseId`, in the
 * session `sessionId`. Empty when the exercise isn't in that session, or
 * when nothing eligible shares its swap group or movement pattern.
 */
export function getSwapCandidates(
  programme: PresetProgramme,
  sessionId: string,
  exerciseId: string,
  library: Exercise[],
  constraints: ProgrammeCheckConstraints = {},
): Exercise[] {
  const session = programme.sessions.find((s) => s.id === sessionId);
  if (!session) return [];
  if (!session.slots.some((slot) => slot.exerciseId === exerciseId)) return [];

  const exercisesById = byId(library);
  const current = exercisesById.get(exerciseId);
  if (!current) return [];

  const usedElsewhere = new Set(session.slots.map((slot) => slot.exerciseId).filter((id) => id !== exerciseId));

  const sameGroup = current.swapGroup
    ? library.filter((candidate) => candidate.swapGroup === current.swapGroup && candidate.id !== current.id)
    : [];
  const pool = sameGroup.length > 0 ? sameGroup : library.filter((candidate) => candidate.movementPattern === current.movementPattern && candidate.id !== current.id);

  return pool.filter((candidate) => candidate.active && !usedElsewhere.has(candidate.id) && isEligible(candidate, constraints));
}

/** A timed slot keeps a seconds range; otherwise the new exercise's own prescribed rep range, falling back to the slot it's replacing. */
function rangeForSwap(newExercise: Exercise, previousSlot: PresetSlot): Pick<PresetSlot, "reps" | "seconds"> {
  const isTimed = newExercise.prescribedDuration !== undefined && newExercise.prescribedReps === undefined;
  if (isTimed) return { seconds: previousSlot.seconds ?? { min: 20, max: 30 } };
  return { reps: previousSlot.reps ?? { min: 8, max: 12 } };
}

export interface SwapSlotResult {
  ok: boolean;
  programme: PresetProgramme;
  /** Set when ok is false — the caller shouldn't use `programme` in that case (it's the unmodified input). */
  error?: string;
}

/**
 * Replaces one slot's exercise with `newExerciseId`, keeping its set count
 * and the swapped-in exercise's own rep/seconds shape. Only succeeds when
 * `newExerciseId` is actually in `getSwapCandidates` for that slot — the
 * caller (a Server Action) decides the intent, this decides whether it's
 * valid (CLAUDE.md rule 2).
 */
export function swapProgrammeSlot(
  programme: PresetProgramme,
  sessionId: string,
  exerciseId: string,
  newExerciseId: string,
  library: Exercise[],
  constraints: ProgrammeCheckConstraints = {},
): SwapSlotResult {
  const candidates = getSwapCandidates(programme, sessionId, exerciseId, library, constraints);
  const chosen = candidates.find((candidate) => candidate.id === newExerciseId);
  if (!chosen) {
    return { ok: false, programme, error: `"${newExerciseId}" isn't a valid swap for "${exerciseId}" in this session.` };
  }

  // Only the first matching slot, even if `exerciseId` were ever duplicated
  // within a session — a swap is a one-slot action, never "every slot like
  // this one".
  let replaced = false;
  const sessions = programme.sessions.map((session) => {
    if (session.id !== sessionId) return session;
    return {
      ...session,
      slots: session.slots.map((slot) => {
        if (replaced || slot.exerciseId !== exerciseId) return slot;
        replaced = true;
        return { exerciseId: chosen.id, sets: slot.sets, supersetGroup: slot.supersetGroup, ...rangeForSwap(chosen, slot) };
      }),
    };
  });

  return { ok: true, programme: { ...programme, sessions } };
}
