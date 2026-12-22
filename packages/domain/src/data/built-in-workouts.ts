/**
 * Standalone built-in workouts (S-023, Maeve: "There should be a full body
 * in there too... We also have a library of exercises... Core blast etc").
 * Each one is its own single-session `PresetProgramme`, not part of any
 * programme's rotation — so the Workouts tab can start it on its own, and
 * it's always built by the same engine rules as everything else (order,
 * sets, reps, rest), never a hand-picked, un-ruled list of exercises.
 */

import { GYM_EQUIPMENT } from "../entities/exercise.js";
import type { NeedsProfile } from "../entities/needs-profile.js";
import type { PresetProgramme, PresetSlot, TargetRange } from "../entities/preset-programme.js";
import { generateProgramme } from "../engine/programme-generator.js";
import { EXERCISES } from "./exercises.js";

/**
 * A generic, equipment-unrestricted profile — this isn't anyone's real
 * training needs, just the input the generator needs to produce one
 * ordinary full-body session the same way it would for a real profile
 * (§6.1–§6.6): intermediate volume, every pattern bucket open to pick
 * from, no emphasis.
 */
const FULL_BODY_PROFILE: NeedsProfile = {
  goal: "general_fitness",
  trainingDuration: "2_to_12_months",
  trainingKind: "free_weights",
  techniqueConfidence: "confident",
  daysPerWeek: 1,
  preferredDays: [],
  sessionMinutes: 45,
  equipment: [...GYM_EQUIPMENT],
  limitations: [],
  avoidExerciseIds: [],
  favouriteExerciseIds: [],
  source: "form",
};

function buildStandaloneFullBody(): PresetProgramme {
  const generated = generateProgramme(FULL_BODY_PROFILE, EXERCISES);
  const session = generated.sessions[0]!;
  return {
    id: "standalone-full-body",
    name: "Full Body",
    // "preset", not "generated": `source` means "built from a real person's needs
    // profile" vs. "hand-authored" (preset-programme-1.ts) — this came from a
    // fixed, generic profile nobody actually submitted, same as Core Blast
    // below, even though it's built by calling the generator rather than by
    // hand. Both are fixed built-ins, neither is personalised.
    source: "preset",
    goal: "general_fitness",
    sessions: [{ ...session, id: "full-body", dayLabel: "Full Body", focus: "Full Body" }],
  };
}

/** The app's one true "Full Body" workout — the generator's own full-body session, same rules, just not tied to any rotation. */
export const STANDALONE_FULL_BODY: PresetProgramme = buildStandaloneFullBody();

/**
 * §6.3's own target ranges for a hand-picked (not generator-built)
 * standalone workout: 8–12 reps whether the slot is compound or isolation
 * (general fitness's compound range and the isolation range are the same
 * numbers — programme-generator.ts's GOAL_SCHEMES/ISOLATION_REPS), 20–30s
 * for anything timed instead (the generator's own fallback for a timed
 * slot with no rep range of its own, compound or isolation alike).
 */
const STANDALONE_REPS: TargetRange = { min: 8, max: 12 };
const STANDALONE_SECONDS: TargetRange = { min: 20, max: 30 };

interface StandaloneWorkoutSpec {
  /** Becomes the session's id (`standalone-<id>` is the programme's own id) and its focus/day-label. */
  id: string;
  name: string;
  emphasis?: PresetProgramme["emphasis"];
  /** 2 for a short, beginner-pitched workout (§6.3's own beginner rule), 3 otherwise. */
  sets: number;
  exerciseIds: string[];
}

/**
 * One hand-picked standalone workout (Core Blast and the Lower Body/Upper
 * Body/Core additions below) — same rules as everywhere else: a timed
 * exercise (no rep range of its own in the library) gets the fallback
 * seconds range; everything else gets the flat 8–12 reps, whatever its
 * exercise class.
 */
function buildStandaloneWorkout(spec: StandaloneWorkoutSpec): PresetProgramme {
  const slots: PresetSlot[] = spec.exerciseIds.map((exerciseId) => {
    const exercise = EXERCISES.find((candidate) => candidate.id === exerciseId);
    if (!exercise) throw new Error(`${spec.name}: unknown exercise "${exerciseId}"`);
    const isTimed = exercise.prescribedDuration !== undefined && exercise.prescribedReps === undefined;
    return isTimed
      ? { exerciseId, sets: spec.sets, seconds: STANDALONE_SECONDS }
      : { exerciseId, sets: spec.sets, reps: STANDALONE_REPS };
  });
  return {
    id: `standalone-${spec.id}`,
    name: spec.name,
    source: "preset",
    goal: "general_fitness",
    emphasis: spec.emphasis,
    sessions: [{ id: spec.id, dayLabel: spec.name, focus: spec.name, slots }],
  };
}

/** One isolation exercise per core movement pattern the library has (programme-checker.ts's `CORE_PATTERNS`) — the book has no compound core pattern at all, so every core slot anywhere in this app is isolation; this is simply four of them instead of one. */
export const STANDALONE_CORE_BLAST = buildStandaloneWorkout({
  id: "core-blast",
  name: "Core Blast",
  emphasis: ["core"],
  sets: 3,
  exerciseIds: ["hanging-knee-raise", "pallof-press", "side-plank", "cable-woodchop"],
});

/**
 * More standalone workouts for the Workouts tab's Lower Body, Upper Body
 * and Core categories (Maeve: "we have a library of exercises, we can add
 * more to this list"). Each is a plain pick from the library across
 * different skill levels and equipment, not derived from any rule — one
 * per category is bodyweight-only and short, where the library has enough
 * bodyweight exercises in that area to make one (there's no bodyweight
 * compound pull exercise, so Upper Body's short one uses a pull-up bar,
 * the least equipment a pulling exercise can need).
 */
export const STANDALONE_BODYWEIGHT_LEGS = buildStandaloneWorkout({
  id: "bodyweight-legs",
  name: "Bodyweight Legs",
  sets: 2,
  exerciseIds: ["bodyweight-squat-pulses", "glute-bridge"],
});

export const STANDALONE_SQUAT_AND_HINGE = buildStandaloneWorkout({
  id: "squat-and-hinge",
  name: "Squat and Hinge",
  sets: 3,
  exerciseIds: ["squats", "romanian-deadlift", "leg-press", "leg-curl"],
});

export const STANDALONE_ADVANCED_LEGS = buildStandaloneWorkout({
  id: "advanced-legs",
  name: "Advanced Legs",
  sets: 3,
  exerciseIds: ["front-squat", "bulgarian-split-squat", "hip-thrust", "leg-curl"],
});

export const STANDALONE_BODYWEIGHT_UPPER_BODY = buildStandaloneWorkout({
  id: "bodyweight-upper-body",
  name: "Bodyweight Upper Body",
  sets: 2,
  exerciseIds: ["push-ups", "dead-hang"],
});

export const STANDALONE_PUSH_AND_PULL = buildStandaloneWorkout({
  id: "push-and-pull",
  name: "Push and Pull",
  sets: 3,
  exerciseIds: ["overhead-press", "chest-supported-db-row", "lateral-raises", "hammer-curl"],
});

export const STANDALONE_ADVANCED_PULL = buildStandaloneWorkout({
  id: "advanced-pull",
  name: "Advanced Pull",
  sets: 3,
  exerciseIds: ["pull-up", "chin-up", "face-pull", "barbell-curl"],
});

export const STANDALONE_BODYWEIGHT_CORE = buildStandaloneWorkout({
  id: "bodyweight-core",
  name: "Bodyweight Core",
  emphasis: ["core"],
  sets: 2,
  exerciseIds: ["plank", "dead-bug", "bird-dog"],
});

export const STANDALONE_CORE_AND_CARRY = buildStandaloneWorkout({
  id: "core-and-carry",
  name: "Core and Carry",
  emphasis: ["core"],
  sets: 3,
  exerciseIds: ["russian-twists", "captains-chair-knee-raise", "farmer-carry", "hanging-knee-raise"],
});

/** Every standalone built-in workout — the Workouts tab lists each one's single session. */
export const STANDALONE_WORKOUTS: readonly PresetProgramme[] = [
  STANDALONE_FULL_BODY,
  STANDALONE_CORE_BLAST,
  STANDALONE_BODYWEIGHT_LEGS,
  STANDALONE_SQUAT_AND_HINGE,
  STANDALONE_ADVANCED_LEGS,
  STANDALONE_BODYWEIGHT_UPPER_BODY,
  STANDALONE_PUSH_AND_PULL,
  STANDALONE_ADVANCED_PULL,
  STANDALONE_BODYWEIGHT_CORE,
  STANDALONE_CORE_AND_CARRY,
];
