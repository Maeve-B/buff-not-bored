/**
 * The §6.4 session-construction rule checker (S-010), shared by preset and
 * generated programmes (entities/preset-programme.ts). Checks the four
 * hard rules only — the soft rules and faff scoring are a tiebreaker for
 * a later optimisation phase, not something a programme can fail.
 *
 * Violations and explained gaps are reported separately (D-016): a
 * required pattern with no eligible COMPOUND candidate anywhere in the
 * given exercise set is an explained gap, never a hard failure. This is
 * true for "core" today for every programme, preset or generated: the
 * library has no compound core-pattern exercise at all (confirmed against
 * data/exercise-profiles.ts), so core coverage is always an explained gap
 * until the library gains one — not a defect in any particular programme.
 * Pattern coverage counts only compound exercises, matching the existing
 * convention already stated in data/exercise-profiles.ts's header comment
 * (dead hang and scapular pull-up are isolation and don't cover vertical
 * pull, for the same reason).
 *
 * Rule 4 ("respect avoids and limitation tags", §6.4) covers three
 * constraints in practice, all enforced through `isEligible`: explicit
 * per-exercise avoids (needs profile §6.1, D-017), joint/region
 * limitation tags, and equipment the given constraints don't include —
 * an avoided, limited or equipment-ineligible exercise is never offered
 * as a coverage candidate either.
 *
 * A slot whose exerciseId doesn't resolve against the given library is a
 * data-integrity problem (an unknown or mistyped id), not something to
 * silently drop — it's reported as its own violation rather than being
 * filtered out of every other check.
 */

import type { Exercise, GymEquipment, JointStressTag, PrimaryPattern } from "../entities/exercise.js";
import type { PresetProgramme, PresetSession, PresetSlot } from "../entities/preset-programme.js";

/**
 * Hip thrust/glute bridge (hip_extension) is hip-dominant, and lunges/
 * split squats/step-ups (lunge_unilateral) are knee-dominant — both are
 * lower-body, same bucket as squat/hinge (spec §3's movement-pattern
 * list groups all four together). Exported alongside the other pattern
 * buckets and `isEligible` so the generator (S-011) can build towards
 * the same §6.4 buckets this checker verifies against, rather than a
 * second, possibly-diverging copy.
 */
export const LOWER_BODY_PATTERNS: readonly PrimaryPattern[] = ["squat", "hinge", "hip_extension", "lunge_unilateral"];
export const PUSH_PATTERNS: readonly PrimaryPattern[] = ["horizontal_push", "vertical_push"];
export const PULL_PATTERNS: readonly PrimaryPattern[] = ["horizontal_pull", "vertical_pull"];
/** §9.1 has no single "core" pattern — any of these counts, per rule 3. */
export const CORE_PATTERNS: readonly PrimaryPattern[] = ["anti_extension", "anti_rotation", "lateral_flexion", "rotation"];

interface PatternBucket {
  name: string;
  patterns: readonly PrimaryPattern[];
}

const SESSION_BUCKETS: readonly PatternBucket[] = [
  { name: "a lower-body pattern", patterns: LOWER_BODY_PATTERNS },
  { name: "a push", patterns: PUSH_PATTERNS },
  { name: "a pull", patterns: PULL_PATTERNS },
  { name: "core", patterns: CORE_PATTERNS },
];

const WEEKLY_BUCKETS: readonly PatternBucket[] = [
  { name: "squat", patterns: ["squat"] },
  { name: "hinge", patterns: ["hinge"] },
  { name: "horizontal push", patterns: ["horizontal_push"] },
  { name: "vertical push", patterns: ["vertical_push"] },
  { name: "horizontal pull", patterns: ["horizontal_pull"] },
  { name: "vertical pull", patterns: ["vertical_pull"] },
  { name: "core", patterns: CORE_PATTERNS },
];

export interface ProgrammeCheckConstraints {
  /** Equipment actually available. Omit to assume everything in the library is available. */
  equipment?: GymEquipment[];
  /** Joint/region limitations to avoid. Omit for none. */
  limitations?: JointStressTag[];
  /** Exercise ids explicitly avoided (needs profile §6.1, D-017) — distinct from `limitations`, which is joint/region tags. Omit for none. */
  avoidExerciseIds?: string[];
}

export interface RuleViolation {
  rule: "order" | "adjacent-muscle" | "session-coverage" | "weekly-coverage" | "avoid-or-limitation" | "unknown-exercise";
  sessionId?: string;
  message: string;
}

export interface ExplainedGap {
  rule: "session-coverage" | "weekly-coverage";
  sessionId?: string;
  pattern: string;
  message: string;
}

/**
 * Never fails on a gap — only on a real violation. `explainedGaps` can
 * repeat the same `pattern` at both session and weekly scope (e.g. every
 * session's "core" gap plus the week's), since each is a true, separate
 * fact about that scope, not a bug — a consumer that displays this to a
 * person should group by `pattern` first rather than listing each scope's
 * gap on its own.
 */
export interface ProgrammeCheckResult {
  passed: boolean;
  violations: RuleViolation[];
  explainedGaps: ExplainedGap[];
}

/** Whether `exercise` respects the given equipment, limitations and avoids (§6.4 rule 4) — shared with the generator (S-011). */
export function isEligible(exercise: Exercise, constraints: ProgrammeCheckConstraints): boolean {
  if (constraints.equipment && !exercise.equipmentNeeded.every((item) => constraints.equipment!.includes(item))) {
    return false;
  }
  if (constraints.limitations && exercise.jointStressTags.some((tag) => constraints.limitations!.includes(tag))) {
    return false;
  }
  if (constraints.avoidExerciseIds?.includes(exercise.id)) {
    return false;
  }
  return true;
}

function matchesBucket(exercise: Exercise, bucket: PatternBucket): boolean {
  return exercise.exerciseClass === "compound" && bucket.patterns.includes(exercise.movementPattern);
}

/**
 * Rule 1: more demanding compound exercises come first, isolation after.
 * Two kinds of slot are excluded from the ordering check, both named
 * explicitly in the spec as exceptions, not modelled as a "priority" flag
 * because none exists yet: assisted/ladder skill work (§10.1 — "pull-up
 * work comes first... because it is the priority skill", identified by
 * `loadDirection: reduce_assistance`), and loaded carries (§10.1's Farmer
 * Carry, placed last as conditioning, pattern `carry`).
 */
function checkOrder(session: PresetSession, byId: Map<string, Exercise>): RuleViolation[] {
  const ordered = session.slots
    .map((slot) => byId.get(slot.exerciseId))
    .filter((exercise): exercise is Exercise => exercise !== undefined)
    .filter((exercise) => exercise.loadDirection !== "reduce_assistance" && exercise.movementPattern !== "carry");

  let seenIsolation = false;
  for (const exercise of ordered) {
    if (exercise.exerciseClass === "isolation") {
      seenIsolation = true;
    } else if (seenIsolation) {
      return [
        {
          rule: "order",
          sessionId: session.id,
          message: `"${exercise.name}" is compound but follows isolation work in ${session.dayLabel} (rule 1: compound before isolation).`,
        },
      ];
    }
  }
  return [];
}

/**
 * Rule 2: no two adjacent, non-superset-paired slots sharing a primary
 * muscle. Narrowed to pairs where at least one side is isolation work —
 * two adjacent COMPOUND lifts sharing a muscle (e.g. Preset 1's Hip
 * Thrust Machine -> Leg Press, both hitting glutes) is ordinary
 * programming, not the wasted/redundant work this rule means to catch.
 * Assisted/ladder skill work (loadDirection: reduce_assistance) is
 * excluded for the same reason as rule 1: it's explicitly deliberate
 * paired skill practice (§10.1's pull-up then dead hang), not sequencing
 * this rule is meant to police.
 */
function checkAdjacentMuscles(session: PresetSession, byId: Map<string, Exercise>): RuleViolation[] {
  const violations: RuleViolation[] = [];
  for (let i = 0; i < session.slots.length - 1; i++) {
    const a = session.slots[i]!;
    const b = session.slots[i + 1]!;
    if (a.supersetGroup !== undefined && a.supersetGroup === b.supersetGroup) continue;
    const exerciseA = byId.get(a.exerciseId);
    const exerciseB = byId.get(b.exerciseId);
    if (!exerciseA || !exerciseB) continue;
    if (exerciseA.loadDirection === "reduce_assistance" || exerciseB.loadDirection === "reduce_assistance") continue;
    if (exerciseA.exerciseClass === "compound" && exerciseB.exerciseClass === "compound") continue;
    const shared = exerciseA.primaryMuscles.find((muscle) => exerciseB.primaryMuscles.includes(muscle));
    if (shared) {
      violations.push({
        rule: "adjacent-muscle",
        sessionId: session.id,
        message: `"${exerciseA.name}" and "${exerciseB.name}" are adjacent in ${session.dayLabel} and both train ${shared}, with no superset pairing (rule 2).`,
      });
    }
  }
  return violations;
}

/** Rules 3a/3b: a required bucket is covered if a used compound exercise matches; otherwise a violation if the library could have covered it, else an explained gap. */
function checkCoverage(
  buckets: readonly PatternBucket[],
  usedExercises: Exercise[],
  library: Exercise[],
  constraints: ProgrammeCheckConstraints,
  rule: "session-coverage" | "weekly-coverage",
  sessionId: string | undefined,
  scopeLabel: string,
): { violations: RuleViolation[]; explainedGaps: ExplainedGap[] } {
  const violations: RuleViolation[] = [];
  const explainedGaps: ExplainedGap[] = [];

  for (const bucket of buckets) {
    if (usedExercises.some((exercise) => matchesBucket(exercise, bucket))) continue;

    const couldHaveCovered = library.some((exercise) => matchesBucket(exercise, bucket) && isEligible(exercise, constraints));
    if (couldHaveCovered) {
      violations.push({
        rule,
        sessionId,
        message: `${scopeLabel} has no exercise for ${bucket.name}, though the library has an eligible one.`,
      });
    } else {
      explainedGaps.push({
        rule,
        sessionId,
        pattern: bucket.name,
        message: `${scopeLabel} has no exercise for ${bucket.name} — no eligible compound exercise exists for it in the given library/constraints.`,
      });
    }
  }
  return { violations, explainedGaps };
}

/** Rule 4: every used exercise must respect the given equipment, limitation tags, and explicit avoids. */
function checkAvoidsAndLimitations(
  session: PresetSession,
  byId: Map<string, Exercise>,
  constraints: ProgrammeCheckConstraints,
): RuleViolation[] {
  const violations: RuleViolation[] = [];
  for (const slot of session.slots) {
    const exercise = byId.get(slot.exerciseId);
    if (!exercise || isEligible(exercise, constraints)) continue;
    const reason = constraints.avoidExerciseIds?.includes(exercise.id)
      ? "is on the avoid list"
      : "needs equipment or stresses a joint outside the given constraints";
    violations.push({
      rule: "avoid-or-limitation",
      sessionId: session.id,
      message: `"${exercise.name}" in ${session.dayLabel} ${reason} (rule 4).`,
    });
  }
  return violations;
}

/** Every slot whose exerciseId doesn't resolve against the given library — a data-integrity problem the checker must surface, not silently drop. */
function checkUnknownExercises(session: PresetSession, byId: Map<string, Exercise>): RuleViolation[] {
  return session.slots
    .filter((slot) => !byId.has(slot.exerciseId))
    .map((slot) => ({
      rule: "unknown-exercise" as const,
      sessionId: session.id,
      message: `"${slot.exerciseId}" in ${session.dayLabel} isn't in the given library.`,
    }));
}

function exercisesIn(slots: PresetSlot[], byId: Map<string, Exercise>): Exercise[] {
  return slots.map((slot) => byId.get(slot.exerciseId)).filter((exercise): exercise is Exercise => exercise !== undefined);
}

/** Checks a programme against every §6.4 hard rule. Never throws — an impossible-to-build programme is not a checker bug. */
export function checkProgramme(
  programme: PresetProgramme,
  library: Exercise[],
  constraints: ProgrammeCheckConstraints = {},
): ProgrammeCheckResult {
  const byId = new Map(library.map((exercise) => [exercise.id, exercise]));
  const violations: RuleViolation[] = [];
  const explainedGaps: ExplainedGap[] = [];

  for (const session of programme.sessions) {
    violations.push(...checkUnknownExercises(session, byId));
    violations.push(...checkOrder(session, byId));
    violations.push(...checkAdjacentMuscles(session, byId));
    violations.push(...checkAvoidsAndLimitations(session, byId, constraints));

    const sessionCoverage = checkCoverage(
      SESSION_BUCKETS,
      exercisesIn(session.slots, byId),
      library,
      constraints,
      "session-coverage",
      session.id,
      session.dayLabel,
    );
    violations.push(...sessionCoverage.violations);
    explainedGaps.push(...sessionCoverage.explainedGaps);
  }

  const allUsedExercises = programme.sessions.flatMap((session) => exercisesIn(session.slots, byId));
  const weeklyCoverage = checkCoverage(WEEKLY_BUCKETS, allUsedExercises, library, constraints, "weekly-coverage", undefined, "The week");
  violations.push(...weeklyCoverage.violations);
  explainedGaps.push(...weeklyCoverage.explainedGaps);

  return { passed: violations.length === 0, violations, explainedGaps };
}
