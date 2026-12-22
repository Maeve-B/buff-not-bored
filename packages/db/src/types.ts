/**
 * The persistence-facing shape of a workout: flatter than domain's `Workout`
 * union on purpose. `Workout`/`WorkoutSession`/`StrengthSession` carry
 * UI/engine-only content (warm-up steps, cool-down target areas, target
 * session duration) that nothing needs to persist yet — this phase only
 * needs enough to reconstruct "what was performed," per requirement 4.
 *
 * One shape serves both workout types uniformly (req. 6): Circuit produces
 * exactly one `LoggedSetInput` per exercise; Classic Strength produces N.
 * Nothing here privileges either as the "real" shape.
 */

import type { RepsUnit, SlotRole, WeightAdjustment, WorkoutStatus, WorkoutType } from "@buff-not-bored/domain";

export interface LoggedSetInput {
  setNumber: number;
  targetReps?: number;
  repsUnit?: RepsUnit;
  targetDuration?: number;
  targetWeight?: number;
  actualWeight?: number;
  actualReps?: number;
  actualDuration?: number;
  completed: boolean;
  loggedAt?: string;
}

export interface LoggedWorkoutExerciseInput {
  exerciseId: string;
  role: SlotRole;
  restSeconds?: number;
  /**
   * The session's weight recommendation for this exercise, split exactly as
   * packages/domain's `WeightRecommendation` keeps it: base weight,
   * ordered adjustments, and the derived final weight — never collapsed
   * into one number. Absent for bodyweight-only exercises with nothing to
   * recommend.
   */
  baseWeight?: number;
  adjustments?: WeightAdjustment[];
  finalWeight?: number;
  sets: LoggedSetInput[];
}

export interface LoggedWorkoutInput {
  workoutType: WorkoutType;
  name: string;
  status: WorkoutStatus;
  /** ISO date — session context, matching domain WorkoutBase.dateIso. */
  dateIso: string;
  programmeId?: string;
  weekNumber?: number;
  scheduledWorkoutId?: string;
  /** §9.4/§6.6 — absent (Circuit) is the same as false: never a light day. */
  isLightDay?: boolean;
  /** How long the session took, start to finish, in ms — absent for a workout not yet completed. */
  durationMs?: number;
  exercises: LoggedWorkoutExerciseInput[];
}

export interface LoggedSetRecord extends LoggedSetInput {
  id: string;
}

export interface LoggedWorkoutExerciseRecord extends Omit<LoggedWorkoutExerciseInput, "sets"> {
  id: string;
  order: number;
  sets: LoggedSetRecord[];
}

export interface LoggedWorkoutRecord extends Omit<LoggedWorkoutInput, "exercises"> {
  id: string;
  exercises: LoggedWorkoutExerciseRecord[];
}

/**
 * Projection for list views (the History screen) — set-level detail is
 * reduced to the same counts/stats `apps/web`'s own HistoryEntry already
 * shows for a just-finished session (lib/types.ts), rather than the full
 * per-set shape `LoggedWorkoutRecord` carries.
 */
export interface LoggedWorkoutSummary {
  id: string;
  workoutType: WorkoutType;
  name: string;
  status: WorkoutStatus;
  dateIso: string;
  /** Absent for a workout saved before this column existed, and for one never completed. */
  durationMs?: number;
  totalSets: number;
  setsCompleted: number;
  /** The heaviest weight actually logged on a completed set, kg — absent if nothing weighted was completed. */
  topWeightKg?: number;
}

/**
 * One recorded weight for an exercise — either actually logged in a
 * completed workout (`getExerciseWeightHistory`) or saved manually via
 * the capability form, independent of any workout
 * (`getManualExerciseWeightLog`). Deliberately origin-agnostic and
 * minimal: just enough to plot/list a chronological series (date +
 * weight); nothing downstream needs to know which source an entry came
 * from, which is exactly what lets the two be merged into one timeline
 * (see apps/web/lib/actions/exercise-weight-history.ts).
 */
export interface ExerciseWeightHistoryEntry {
  dateIso: string;
  weight: number;
}
