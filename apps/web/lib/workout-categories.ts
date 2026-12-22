/**
 * Categories for the Workouts tab's tiles (S-023, Maeve: "categories
 * include: Lower body, upper body, core, full body... tiles with
 * placeholders, I'll add images/illustrations later"). A category is a
 * name plus a list of workout ids, so it's easy to add workouts or whole
 * categories later.
 *
 * Preset Programme 1's "Glutes and legs" (Friday) stays under Full Body
 * rather than moving to Lower Body: of its 8 exercises, only 2 (hip
 * thrust, leg press) are lower-body — the other 6 are pull-up work, an
 * incline press, a row, lateral raises and a loaded carry, so it's
 * genuinely a full-body session, same as the other two (D-035).
 */

import {
  EXERCISES,
  recommendedRestSeconds,
  type Exercise,
  type GymEquipment,
  type PresetSlot,
} from "@buff-not-bored/domain";
import { EQUIPMENT_LABELS } from "./needs-labels";
import { getTodayWorkout } from "./workout-service";
import { listBuiltInStrengthWorkouts } from "./built-in-workouts";

export interface WorkoutCategory {
  id: string;
  name: string;
  /** Session ids from listBuiltInStrengthWorkouts(), or the literal "circuit". */
  workoutIds: string[];
}

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  { id: "lower-body", name: "Lower Body", workoutIds: ["bodyweight-legs", "squat-and-hinge", "advanced-legs"] },
  { id: "upper-body", name: "Upper Body", workoutIds: ["bodyweight-upper-body", "push-and-pull", "advanced-pull"] },
  { id: "core", name: "Core", workoutIds: ["core-blast", "bodyweight-core", "core-and-carry"] },
  { id: "full-body", name: "Full Body", workoutIds: ["monday", "wednesday", "friday", "full-body", "circuit"] },
];

export interface WorkoutTile {
  key: string;
  label: string;
  href: string;
  /** Approx, estimated from the engine's own sets/reps/rest — a placeholder until the card's own design arrives. */
  approxMinutes: number;
  exerciseCount: number;
  equipment: string;
  /** 1 = beginner, 2 = intermediate, 3 = advanced — the hardest exercise's skill level in the session. */
  intensity: 1 | 2 | 3;
}

const SKILL_LEVEL_STARS: Record<Exercise["skillLevel"], 1 | 2 | 3> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

/** A plain, documented guess at a rep's own tempo — the one number here the engine doesn't already supply. */
const ESTIMATED_SECONDS_PER_REP = 3;

function equipmentLabelFor(exercises: Exercise[]): string {
  const needed = new Set<GymEquipment>();
  for (const exercise of exercises) {
    for (const item of exercise.equipmentNeeded) needed.add(item);
  }
  return [...needed]
    .map((item) => EQUIPMENT_LABELS[item])
    .sort()
    .join(", ");
}

function intensityFor(exercises: Exercise[]): 1 | 2 | 3 {
  return exercises.reduce<1 | 2 | 3>((max, exercise) => {
    const level = SKILL_LEVEL_STARS[exercise.skillLevel];
    return level > max ? level : max;
  }, 1);
}

function midpoint(range: { min: number; max: number }): number {
  return (range.min + range.max) / 2;
}

/**
 * The slot's own sets, reps/seconds and the engine's recommended rest
 * (§6.3) — not a flat per-set guess. Rest is only between sets, so a
 * 3-set exercise rests twice, not three times (no rest after its own last set).
 */
function estimatedSlotSeconds(slot: PresetSlot, exercise: Exercise): number {
  const restSeconds = midpoint(recommendedRestSeconds(exercise.exerciseClass));
  const workSeconds = slot.seconds ? midpoint(slot.seconds) : midpoint(slot.reps!) * ESTIMATED_SECONDS_PER_REP;
  return slot.sets * workSeconds + Math.max(slot.sets - 1, 0) * restSeconds;
}

export function workoutTilesFor(categoryId: string): WorkoutTile[] {
  const category = WORKOUT_CATEGORIES.find((candidate) => candidate.id === categoryId);
  if (!category) return [];

  const builtIn = listBuiltInStrengthWorkouts();
  return category.workoutIds
    .map((workoutId): WorkoutTile | undefined => {
      if (workoutId === "circuit") {
        const circuit = getTodayWorkout();
        const exercises = circuit.mainExercises.map((planned) => planned.exercise);
        return {
          key: "circuit",
          // Circuit's own internal name is "Full Body" too (WORKOUT_NAME) — label it
          // "Circuit" here so it doesn't read as a duplicate of the standalone Full Body workout.
          label: "Circuit",
          href: "/circuit",
          approxMinutes: circuit.targetSessionDuration.minMinutes,
          exerciseCount: exercises.length,
          equipment: equipmentLabelFor(exercises),
          intensity: intensityFor(exercises),
        };
      }
      const found = builtIn.find((item) => item.session.id === workoutId);
      if (!found) return undefined;
      const exercises = found.session.slots
        .map((slot) => EXERCISES.find((exercise) => exercise.id === slot.exerciseId))
        .filter((exercise): exercise is Exercise => exercise !== undefined);
      const totalSeconds = found.session.slots.reduce((sum, slot) => {
        const exercise = exercises.find((candidate) => candidate.id === slot.exerciseId);
        return exercise ? sum + estimatedSlotSeconds(slot, exercise) : sum;
      }, 0);
      return {
        key: found.session.id,
        label: found.session.focus,
        href: `/workouts/${found.session.id}`,
        approxMinutes: Math.round(totalSeconds / 60),
        exerciseCount: found.session.slots.length,
        equipment: equipmentLabelFor(exercises),
        intensity: intensityFor(exercises),
      };
    })
    .filter((tile): tile is WorkoutTile => tile !== undefined);
}
