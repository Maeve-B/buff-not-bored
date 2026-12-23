/**
 * Reads free text typed into the "Or say it your way" box (spec §5.14
 * Phase 1 scope note, §6.1) and picks out what it recognises, as partial
 * answers to the same setup conversation (needs-conversation.ts) the form
 * already asks. Deliberately simple phrase/keyword matching, not real
 * language understanding — the conversation's own follow-up questions are
 * the safety net for anything this misses or gets wrong (§4.1: the AI/text
 * layer only collects and structures; nothing here decides a programme).
 *
 * Kept as a standalone pure function, separate from the chat's UI, so a
 * real AI model could later replace just this file without touching the
 * conversation flow it feeds (§5.14 Phase 4).
 *
 * What it deliberately never guesses: training duration, kind of training
 * and technique confidence. Those decide your experience level, which
 * steps the exercises' difficulty — too consequential to infer from a
 * sentence, so they're always asked outright.
 */

import { GYM_EQUIPMENT, JOINT_STRESS_TAGS, type GymEquipment, type JointStressTag } from "./exercise.js";
import { MAX_DAYS_PER_WEEK, MAX_NOTE_LENGTH, MIN_DAYS_PER_WEEK, type Emphasis, type NeedsGoal } from "./needs-profile.js";
import type { NeedsAnswers } from "./needs-conversation.js";

/** One thing the parser picked out, named and summed up for a "here's what we caught" display. */
export interface FreeTextUnderstood {
  field: keyof NeedsAnswers;
  summary: string;
}

export interface FreeTextSetupResult {
  answers: NeedsAnswers;
  understood: FreeTextUnderstood[];
}

/** A library exercise, by just the two fields the "avoid" matcher needs. */
export interface LibraryExerciseRef {
  id: string;
  name: string;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
};

function parseNumberToken(token: string): number | undefined {
  if (/^\d+$/.test(token)) return Number(token);
  return NUMBER_WORDS[token.toLowerCase()];
}

function findDaysPerWeek(lower: string): number | undefined {
  const match = lower.match(/(\d+|one|two|three|four|five|six|seven)\s*(?:x|times)?\s*(?:a|per|\/)?\s*week|(\d+|one|two|three|four|five|six|seven)\s*days?\b/);
  if (!match) return undefined;
  const n = parseNumberToken(match[1] ?? match[2] ?? "");
  if (n === undefined || n < MIN_DAYS_PER_WEEK || n > MAX_DAYS_PER_WEEK) return undefined;
  return n;
}

function findSessionMinutes(lower: string): number | undefined {
  if (/\bhalf\s+an?\s+hour\b/.test(lower)) return 30;
  if (/\ban?\s+hour\s+and\s+a?\s*half\b/.test(lower)) return 90;
  if (/\ban?\s+hour\b/.test(lower)) return 60;
  const match = lower.match(/(\d+)\s*(?:min(?:ute)?s?)\b/);
  if (!match) return undefined;
  return Number(match[1]);
}

const GOAL_PHRASES: Array<{ phrase: RegExp; goal: NeedsGoal }> = [
  { phrase: /\b(stronger|strength|strong)\b/, goal: "strength" },
  { phrase: /\b(muscle|hypertrophy|bigger|size|bulk)\b/, goal: "hypertrophy" },
  {
    // No specific goal named: whole/full body, or asking us to pick for you — general fitness.
    phrase:
      /\b(fitness|fit|healthy|shape|eas(e|ing) back|less bored|bored|whole body|full body|suggest something|something for me|you (choose|decide|pick)|whatever (works|you think|is best))\b/,
    goal: "general_fitness",
  },
];

const EMPHASIS_PHRASES: Array<{ phrase: RegExp; emphasis: Emphasis }> = [
  { phrase: /\bpull[\s-]?up\b/, emphasis: "pull_up" },
  { phrase: /\bhourglass\b/, emphasis: "hourglass" },
  { phrase: /\binverted[\s-]?triangle\b/, emphasis: "inverted_triangle" },
  { phrase: /\bglute/, emphasis: "glutes" },
  { phrase: /\b(core|abs|six[\s-]?pack)\b/, emphasis: "core" },
];

function findGoalAndEmphasis(lower: string): { goal?: NeedsGoal; emphasis?: Emphasis } {
  const goal = GOAL_PHRASES.find(({ phrase }) => phrase.test(lower))?.goal;
  const emphasis = EMPHASIS_PHRASES.find(({ phrase }) => phrase.test(lower))?.emphasis;
  // "My first pull-up" names no goal outright — strength is what gets you there.
  return { goal: goal ?? (emphasis ? "strength" : undefined), emphasis };
}

const EQUIPMENT_PHRASES: Array<{ phrase: string; equipment: GymEquipment }> = [
  { phrase: "pull-up bar", equipment: "pull_up_bar" },
  { phrase: "pull up bar", equipment: "pull_up_bar" },
  { phrase: "pullup bar", equipment: "pull_up_bar" },
  { phrase: "barbell", equipment: "barbell" },
  { phrase: "squat rack", equipment: "rack" },
  { phrase: "rack", equipment: "rack" },
  { phrase: "dumbbell", equipment: "dumbbells" },
  { phrase: "kettlebell", equipment: "kettlebell" },
  { phrase: "bench", equipment: "bench" },
  { phrase: "cable", equipment: "cable" },
  { phrase: "machine", equipment: "machine" },
  { phrase: "resistance band", equipment: "band" },
  { phrase: "band", equipment: "band" },
  { phrase: "no equipment", equipment: "bodyweight" },
  { phrase: "bodyweight", equipment: "bodyweight" },
  { phrase: "body weight", equipment: "bodyweight" },
];

function findEquipment(lower: string): GymEquipment[] {
  const found = new Set<GymEquipment>();
  for (const { phrase, equipment } of EQUIPMENT_PHRASES) {
    if (lower.includes(phrase)) found.add(equipment);
  }
  // Order matches GYM_EQUIPMENT, not discovery order, so the summary reads consistently.
  return GYM_EQUIPMENT.filter((item) => found.has(item));
}

const LIMITATION_PHRASES: Array<{ phrase: RegExp; tag: JointStressTag }> = [
  { phrase: /\bknee/, tag: "knee" },
  { phrase: /\b(lower back|low back|lumbar|back pain|bad back)\b/, tag: "lower_back" },
  { phrase: /\bshoulder/, tag: "shoulder" },
  { phrase: /\bwrist/, tag: "wrist" },
  { phrase: /\belbow/, tag: "elbow" },
  { phrase: /\bhip/, tag: "hip" },
];

function findLimitations(lower: string): JointStressTag[] {
  const found = new Set<JointStressTag>();
  for (const { phrase, tag } of LIMITATION_PHRASES) {
    if (phrase.test(lower)) found.add(tag);
  }
  return JOINT_STRESS_TAGS.filter((tag) => found.has(tag));
}

/** Singular-ish, punctuation-insensitive stem, so "push ups" matches a library exercise named "Push-Ups". */
function stem(text: string): string {
  const normalised = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return normalised.replace(/s$/, "");
}

/** "no burpees", "avoid burpees", "not keen on burpees" — matched against the library by name. */
function findAvoidExercises(lower: string, library: readonly LibraryExerciseRef[]): { ids: string[]; matchedPhrases: string[]; unmatchedPhrases: string[] } {
  const avoidMatch = lower.matchAll(/\b(?:no|avoid|not keen on|hate|skip)\s+([a-z][a-z\s-]{2,30}?)(?:[,.!]|$|\band\b)/g);
  const ids = new Set<string>();
  const matchedPhrases: string[] = [];
  const unmatchedPhrases: string[] = [];
  for (const match of avoidMatch) {
    const phrase = match[1]!.trim();
    if (phrase.length === 0) continue;
    const phraseStem = stem(phrase);
    const hit = library.find((exercise) => stem(exercise.name).includes(phraseStem) || phraseStem.includes(stem(exercise.name)));
    if (hit) {
      ids.add(hit.id);
      matchedPhrases.push(phrase);
    } else {
      unmatchedPhrases.push(phrase);
    }
  }
  return { ids: [...ids], matchedPhrases, unmatchedPhrases };
}

/**
 * Reads free text and returns the partial answers it recognised, plus a
 * plain-language summary of each one for a "here's what we caught" display.
 * Never silently drops anything it noticed but couldn't structure (an
 * unmatched "avoid" phrase, any mention of a limitation) — those go into
 * `limitationNote`/`likesDislikes` as your own words, for the summary step
 * to show and the conversation to ask about if needed.
 */
export function parseFreeTextSetup(text: string, library: readonly LibraryExerciseRef[] = []): FreeTextSetupResult {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const answers: NeedsAnswers = {};
  const understood: FreeTextUnderstood[] = [];

  const { goal, emphasis } = findGoalAndEmphasis(lower);
  if (goal) {
    answers.goal = goal;
    understood.push({ field: "goal", summary: goalSummary(goal) });
  }
  if (emphasis) {
    answers.emphasis = emphasis;
    understood.push({ field: "emphasis", summary: `Extra focus: ${emphasisSummary(emphasis)}` });
  }

  const days = findDaysPerWeek(lower);
  if (days !== undefined) {
    answers.daysPerWeek = days;
    understood.push({ field: "daysPerWeek", summary: `${days} days a week` });
  }

  const minutes = findSessionMinutes(lower);
  if (minutes !== undefined) {
    answers.sessionMinutes = minutes;
    understood.push({ field: "sessionMinutes", summary: `${minutes} minutes a session` });
  }

  const equipment = findEquipment(lower);
  if (equipment.length > 0) {
    answers.equipment = equipment;
    understood.push({ field: "equipment", summary: `Equipment: ${equipment.join(", ")}` });
  }

  const limitations = findLimitations(lower);
  if (limitations.length > 0) {
    answers.limitations = limitations;
    answers.limitationNote = trimmed.slice(0, MAX_NOTE_LENGTH);
    understood.push({ field: "limitations", summary: `Needs care: ${limitations.join(", ")} — noted in your own words too` });
  }

  const avoids = findAvoidExercises(lower, library);
  if (avoids.ids.length > 0) {
    answers.avoidExerciseIds = avoids.ids;
    understood.push({ field: "avoidExerciseIds", summary: `Avoid: ${avoids.matchedPhrases.join(", ")}` });
  }
  if (avoids.unmatchedPhrases.length > 0) {
    answers.likesDislikes = [answers.likesDislikes, ...avoids.unmatchedPhrases.map((phrase) => `Avoid: ${phrase}`)].filter(Boolean).join("; ").slice(0, MAX_NOTE_LENGTH);
    understood.push({ field: "likesDislikes", summary: `Noted, couldn't match to an exercise: ${avoids.unmatchedPhrases.join(", ")}` });
  }

  return { answers, understood };
}

function goalSummary(goal: NeedsGoal): string {
  const labels: Record<NeedsGoal, string> = { strength: "Get stronger", hypertrophy: "Build muscle", general_fitness: "General fitness" };
  return `Goal: ${labels[goal]}`;
}

function emphasisSummary(emphasis: Emphasis): string {
  const labels: Record<Emphasis, string> = {
    glutes: "Glutes",
    core: "Core",
    pull_up: "Pull-up",
    hourglass: "Hourglass",
    inverted_triangle: "Inverted triangle",
  };
  return labels[emphasis];
}
