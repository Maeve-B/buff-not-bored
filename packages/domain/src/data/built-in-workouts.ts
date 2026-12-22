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
import type { PresetProgramme, PresetSlot } from "../entities/preset-programme.js";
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
 * Core Blast: one isolation exercise per core movement pattern the
 * library has (programme-checker.ts's `CORE_PATTERNS`) — the book has no
 * compound core pattern at all (programme-generator.ts's own header
 * comment), so every core slot anywhere in this app is isolation; this is
 * simply four of them instead of one. Same §6.3 isolation rules as every
 * other isolation slot: 8–12 reps, 3 sets; a held exercise (the side
 * plank) is timed instead, at the generator's own 20–30s fallback for a
 * timed isolation slot with no rep range of its own.
 */
const CORE_BLAST_EXERCISE_IDS = ["hanging-knee-raise", "pallof-press", "side-plank", "cable-woodchop"];

function buildStandaloneCoreBlast(): PresetProgramme {
  const slots: PresetSlot[] = CORE_BLAST_EXERCISE_IDS.map((exerciseId) => {
    if (!EXERCISES.some((exercise) => exercise.id === exerciseId)) {
      throw new Error(`Core Blast: unknown exercise "${exerciseId}"`);
    }
    return exerciseId === "side-plank"
      ? { exerciseId, sets: 3, seconds: { min: 20, max: 30 } }
      : { exerciseId, sets: 3, reps: { min: 8, max: 12 } };
  });
  return {
    id: "standalone-core-blast",
    name: "Core Blast",
    source: "preset",
    goal: "general_fitness",
    emphasis: ["core"],
    sessions: [{ id: "core-blast", dayLabel: "Core Blast", focus: "Core Blast", slots }],
  };
}

export const STANDALONE_CORE_BLAST: PresetProgramme = buildStandaloneCoreBlast();

/** Every standalone built-in workout — the Workouts tab lists each one's single session. */
export const STANDALONE_WORKOUTS: readonly PresetProgramme[] = [STANDALONE_FULL_BODY, STANDALONE_CORE_BLAST];
