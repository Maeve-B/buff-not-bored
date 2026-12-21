/**
 * The programme generator (S-011, §6.1–§6.6, §4.1, §9.3): turns a needs
 * profile into a full `PresetProgramme` the §6.4 rule checker
 * (programme-checker.ts, S-010) accepts. Pure and deterministic — the same
 * profile and library always produce the same programme (no randomness,
 * no clock, no I/O), so this is safe to call from a Server Action (§4.1:
 * the AI only collects and structures a profile; this engine decides).
 *
 * Phase 1 scope (D-016, D-017, matching needs-profile.ts): full-body
 * sessions only, 2–4 days a week, goal strength/hypertrophy/general
 * fitness. Splits (§6.2: "only used when days per week ≥ 4") are Phase 2 —
 * needs-profile.ts caps daysPerWeek at 4 and doesn't collect a split
 * preference, so there is nothing yet to decide a split from.
 *
 * §6.3's load/rep/rest table has no row for "general fitness" (only
 * strength, hypertrophy, muscular endurance and circuit) and muscular
 * endurance isn't in Phase 1's goal vocabulary (needs-profile.ts
 * NEEDS_GOALS). General fitness is treated here as hypertrophy's rep
 * range and double-progression feel — moderate reps, sensible volume —
 * since that is the closest existing row, not a literal reading of the
 * spec. Flag if this should instead land closer to muscular endurance.
 *
 * Session design, deliberately simple for Phase 1:
 * - One lower-body compound (squat/hinge/hip-extension), one push
 *   compound, one pull compound, in that order (hard rule 1: compound
 *   before isolation; soft rule: lower-body compound before upper-body
 *   compound when not alternated, §6.4).
 * - One core isolation exercise (the library has no compound core
 *   pattern at all — programme-checker.ts's own header comment — so core
 *   is always an explained gap against the hard coverage rule, exactly
 *   as it is for Preset Programme 1; it's still included because the
 *   product wants every full-body session to touch core, §6.4 rule 3).
 * - Up to two accessory isolation exercises: one cycling through
 *   arms/shoulders for general balance, and one more matching the
 *   profile's emphasis, if any. Both are skipped (not forced) when no
 *   eligible exercise exists, or when the only candidate would share a
 *   primary muscle with the slot right before it (hard rule 2) — picking
 *   fewer accessories is always safe; picking a rule-breaking one is not.
 * - No supersets, no faff scoring: both are soft/tiebreaker concerns
 *   (§6.4) a first generator doesn't need to get right.
 *
 * Variety across the week ("buff, not bored") comes from cycling the
 * specific pattern used for each bucket by day index (for example lower
 * body alternates squat → hinge → hip-extension → squat …), and from
 * cycling *which* eligible exercise fills a pattern by day index too, so
 * a 3+ day week rarely repeats the same exercise on back-to-back days.
 * This also drives weekly coverage (rule 3's weekly half): with 2+ days,
 * squat and hinge land on different days, as do horizontal/vertical push
 * and horizontal/vertical pull — covering every weekly bucket the
 * eligible library can support, without hard-coding which day does what.
 */

import type { Exercise, PrimaryPattern } from "../entities/exercise.js";
import { deriveTrainingStatus, type Emphasis, type NeedsGoal, type NeedsProfile, type TrainingStatus } from "../entities/needs-profile.js";
import type { PresetProgramme, PresetSession, PresetSlot, TargetRange } from "../entities/preset-programme.js";
import { CORE_PATTERNS, isEligible, LOWER_BODY_PATTERNS, PULL_PATTERNS, PUSH_PATTERNS } from "./programme-checker.js";

/** §6.3: isolation work in a strength (or any) programme stays at 8–12 reps regardless of goal. */
const ISOLATION_REPS: TargetRange = { min: 8, max: 12 };
/** Fallback for a timed (duration-based) isolation exercise, e.g. plank or side plank. */
const ISOLATION_SECONDS: TargetRange = { min: 20, max: 30 };

interface GoalScheme {
  compoundReps: TargetRange;
  compoundSeconds: TargetRange;
}

/** §6.3. Strength keeps reps fixed (the default of 5) for the load-nudge strategy; hypertrophy and general fitness use a range for double progression (§6.5). */
const GOAL_SCHEMES: Record<NeedsGoal, GoalScheme> = {
  strength: { compoundReps: { min: 5, max: 5 }, compoundSeconds: { min: 20, max: 30 } },
  hypertrophy: { compoundReps: { min: 8, max: 12 }, compoundSeconds: { min: 20, max: 30 } },
  general_fitness: { compoundReps: { min: 8, max: 12 }, compoundSeconds: { min: 20, max: 30 } },
};

/** §6.3: 1–3 sets for a beginner, 3+ for intermediate and advanced. */
function setsFor(trainingStatus: TrainingStatus): number {
  return trainingStatus === "beginner" ? 2 : 3;
}

function slotRange(exercise: Exercise, scheme: GoalScheme): Pick<PresetSlot, "reps" | "seconds"> {
  const isTimed = exercise.prescribedDuration !== undefined && exercise.prescribedReps === undefined;
  if (exercise.exerciseClass === "compound") {
    return isTimed ? { seconds: scheme.compoundSeconds } : { reps: scheme.compoundReps };
  }
  return isTimed ? { seconds: ISOLATION_SECONDS } : { reps: ISOLATION_REPS };
}

/** A candidate's position in the given exercise array, for a stable, deterministic sort. */
function indexRank(library: Exercise[]): Map<string, number> {
  return new Map(library.map((exercise, index) => [exercise.id, index]));
}

/**
 * Candidates for one of `patterns`, cycling the pattern itself by
 * `dayIndex` so a bucket with more than one eligible pattern (lower body,
 * push, pull) doesn't always reach for the same one, then cycling *which*
 * exercise within that pattern by `dayIndex` too. Favourites sort first.
 * Falls back through the remaining patterns in the bucket, in cycle
 * order, before giving up — an empty result means nothing in the
 * (already filtered-to-eligible) pool matches any pattern in the bucket.
 */
function pickForBucket(
  patterns: readonly PrimaryPattern[],
  pool: Exercise[],
  dayIndex: number,
  favourites: ReadonlySet<string>,
  exclude: ReadonlySet<string>,
  rank: Map<string, number>,
): Exercise | undefined {
  for (let offset = 0; offset < patterns.length; offset++) {
    const pattern = patterns[(dayIndex + offset) % patterns.length]!;
    const candidates = pool
      .filter((exercise) => exercise.movementPattern === pattern && !exclude.has(exercise.id))
      .sort((a, b) => {
        const favouriteDiff = Number(favourites.has(b.id)) - Number(favourites.has(a.id));
        return favouriteDiff !== 0 ? favouriteDiff : rank.get(a.id)! - rank.get(b.id)!;
      });
    if (candidates.length > 0) return candidates[dayIndex % candidates.length];
  }
  return undefined;
}

/** True if adding `exercise` right after `previous` would break hard rule 2 (no two adjacent, unpaired slots sharing a primary muscle). */
function conflictsWithPrevious(exercise: Exercise, previous: Exercise | undefined): boolean {
  if (!previous) return false;
  if (exercise.exerciseClass === "compound" && previous.exerciseClass === "compound") return false;
  return exercise.primaryMuscles.some((muscle) => previous.primaryMuscles.includes(muscle));
}

interface BuiltSlot {
  slot: PresetSlot;
  exercise: Exercise;
}

function buildSlot(exercise: Exercise, scheme: GoalScheme, sets: number): BuiltSlot {
  return { slot: { exerciseId: exercise.id, sets, ...slotRange(exercise, scheme) }, exercise };
}

interface SessionBuild {
  session: PresetSession;
  explanations: string[];
}

const DAY_LABELS = ["Day 1", "Day 2", "Day 3", "Day 4"];

function buildSession(
  dayIndex: number,
  profile: NeedsProfile,
  trainingStatus: TrainingStatus,
  scheme: GoalScheme,
  sets: number,
  compoundPool: Exercise[],
  isolationPool: Exercise[],
  rank: Map<string, number>,
): SessionBuild {
  const favourites = new Set(profile.favouriteExerciseIds);
  const usedToday = new Set<string>();
  const built: BuiltSlot[] = [];
  const explanations: string[] = [];

  const required: Array<{ bucketName: string; patterns: readonly PrimaryPattern[] }> = [
    { bucketName: "a lower-body exercise", patterns: LOWER_BODY_PATTERNS },
    { bucketName: "a push", patterns: PUSH_PATTERNS },
    { bucketName: "a pull", patterns: PULL_PATTERNS },
  ];

  for (const { bucketName, patterns } of required) {
    const exercise = pickForBucket(patterns, compoundPool, dayIndex, favourites, usedToday, rank);
    if (!exercise) {
      explanations.push(`${DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`}: no eligible exercise covers ${bucketName} — explained gap, not a failure.`);
      continue;
    }
    usedToday.add(exercise.id);
    built.push(buildSlot(exercise, scheme, sets));
    explanations.push(
      `${DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`}: ${exercise.name} for ${bucketName}${
        favourites.has(exercise.id) ? " — one of your favourites" : ""
      }.`,
    );
  }

  const core = pickForBucket(CORE_PATTERNS, isolationPool, dayIndex, favourites, usedToday, rank);
  if (core && !conflictsWithPrevious(core, built.at(-1)?.exercise)) {
    usedToday.add(core.id);
    built.push(buildSlot(core, scheme, sets));
    explanations.push(`${DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`}: ${core.name} for core.`);
  }

  // One general arms/shoulders accessory, for balance and variety.
  const accessoryPatterns: readonly PrimaryPattern[] = ["elbow_flexion", "elbow_extension", "shoulder_raise"];
  const accessory = pickForBucket(accessoryPatterns, isolationPool, dayIndex, favourites, usedToday, rank);
  if (accessory && !conflictsWithPrevious(accessory, built.at(-1)?.exercise)) {
    usedToday.add(accessory.id);
    built.push(buildSlot(accessory, scheme, sets));
    explanations.push(`${DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`}: ${accessory.name} as an accessory.`);
  }

  // One more accessory matching the profile's emphasis, if it has one.
  if (profile.emphasis) {
    const emphasisPatterns = EMPHASIS_PATTERNS[profile.emphasis];
    const emphasisExercise = pickForBucket(emphasisPatterns, isolationPool, dayIndex, favourites, usedToday, rank);
    if (emphasisExercise && !conflictsWithPrevious(emphasisExercise, built.at(-1)?.exercise)) {
      usedToday.add(emphasisExercise.id);
      built.push(buildSlot(emphasisExercise, scheme, sets));
      explanations.push(`${DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`}: ${emphasisExercise.name} for your ${profile.emphasis.replace("_", " ")} emphasis.`);
    }
  }

  const dayLabel = DAY_LABELS[dayIndex] ?? `Day ${dayIndex + 1}`;
  return {
    session: {
      id: `generated-day-${dayIndex + 1}`,
      dayLabel,
      focus: built
        .slice(0, 3)
        .map((b) => b.exercise.name)
        .join(" and "),
      slots: built.map((b) => b.slot),
    },
    explanations,
  };
}

/** Which isolation pattern(s) a profile's optional emphasis (§6.1) favours, beyond the exercises a session already covers. */
const EMPHASIS_PATTERNS: Record<Emphasis, readonly PrimaryPattern[]> = {
  glutes: ["hip_extension"],
  core: ["anti_extension", "anti_rotation", "lateral_flexion", "rotation"],
  pull_up: ["vertical_pull"],
};

/**
 * Builds a `PresetProgramme` (source `"generated"`) from a saved needs
 * profile and the active exercise library. Never throws: an input the
 * library can't fully satisfy (for example dumbbells-only with no
 * eligible vertical pull) shows up as a missing slot and an explanation,
 * the same "explained gap" the rule checker already reports for core
 * (D-016) — not a generation failure.
 */
export function generateProgramme(profile: NeedsProfile, library: Exercise[]): PresetProgramme {
  const trainingStatus = deriveTrainingStatus(profile);
  const scheme = GOAL_SCHEMES[profile.goal];
  const sets = setsFor(trainingStatus);

  const eligible = library.filter(
    (exercise) =>
      exercise.active &&
      isEligible(exercise, {
        equipment: profile.equipment,
        limitations: profile.limitations,
        avoidExerciseIds: profile.avoidExerciseIds,
      }),
  );
  const compoundPool = eligible.filter((exercise) => exercise.exerciseClass === "compound");
  const isolationPool = eligible.filter((exercise) => exercise.exerciseClass === "isolation");
  const rank = indexRank(library);

  const explanations: string[] = [
    `Goal: ${profile.goal.replace("_", " ")}${profile.emphasis ? `, with an emphasis on ${profile.emphasis.replace("_", " ")}` : ""}.`,
    `Built for ${trainingStatus} training experience, ${profile.daysPerWeek} day${profile.daysPerWeek === 1 ? "" : "s"} a week, full body each time.`,
  ];
  if (profile.limitations.length > 0) {
    explanations.push(`Avoiding exercises that load: ${profile.limitations.join(", ")}.`);
  }
  if (profile.avoidExerciseIds.length > 0) {
    explanations.push(`Leaving out ${profile.avoidExerciseIds.length} exercise${profile.avoidExerciseIds.length === 1 ? "" : "s"} you asked to avoid.`);
  }

  const sessions: PresetSession[] = [];
  for (let day = 0; day < profile.daysPerWeek; day++) {
    const built = buildSession(day, profile, trainingStatus, scheme, sets, compoundPool, isolationPool, rank);
    sessions.push(built.session);
    explanations.push(...built.explanations);
  }

  return {
    id: "generated-programme",
    name: `Your ${profile.daysPerWeek}-day ${profile.goal.replace("_", " ")} programme`,
    source: "generated",
    goal: profile.goal,
    emphasis: profile.emphasis ? [profile.emphasis] : undefined,
    trainingStatusTarget: trainingStatus,
    explanations,
    generationInputs: profile,
    sessions,
  };
}
