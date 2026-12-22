/**
 * Categories for the Workouts tab's tiles (S-023, Maeve: "categories
 * include: Lower body, upper body, core, full body... tiles with
 * placeholders, I'll add images/illustrations later"). A category is a
 * name plus a list of workout ids, so it's easy to add workouts or whole
 * categories later. Preset Programme 1's three sessions, the standalone
 * Full Body workout and Circuit are all full-body sessions, so they sit
 * under Full Body; Lower Body and Upper Body have nothing in them yet —
 * there's no built-in workout that's just one or the other.
 */

import { EXERCISES, type Exercise, type GymEquipment } from "@buff-not-bored/domain";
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
  { id: "lower-body", name: "Lower Body", workoutIds: [] },
  { id: "upper-body", name: "Upper Body", workoutIds: [] },
  { id: "core", name: "Core", workoutIds: ["core-blast"] },
  { id: "full-body", name: "Full Body", workoutIds: ["monday", "wednesday", "friday", "full-body", "circuit"] },
];

export interface WorkoutTile {
  key: string;
  label: string;
  href: string;
  /** Approx, one simple estimate (3 min per working set) — a placeholder until the card's own design arrives. */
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
      const totalSets = found.session.slots.reduce((sum, slot) => sum + slot.sets, 0);
      return {
        key: found.session.id,
        label: found.session.focus,
        href: `/workouts/${found.session.id}`,
        approxMinutes: totalSets * 3,
        exerciseCount: found.session.slots.length,
        equipment: equipmentLabelFor(exercises),
        intensity: intensityFor(exercises),
      };
    })
    .filter((tile): tile is WorkoutTile => tile !== undefined);
}
