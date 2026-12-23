"use server";

/** The app/server boundary for the setup conversation (S-015). */

import {
  clearNeedsConversationDraft,
  getNeedsConversationDraft,
  getNeedsProfile,
  saveNeedsConversationDraft,
  saveNeedsProfile,
} from "@buff-not-bored/db";
import {
  conversationStep,
  EXERCISES,
  NeedsProfileValidationError,
  profileFromAnswers,
  recommendSessionMinutes,
  STEP_IDS,
  type NeedsAnswers,
  type NeedsConversationDraft,
  type NeedsProfile,
  type NeedsProfileIssue,
  type SessionMinutesRecommendation,
  type StepId,
} from "@buff-not-bored/domain";
import { pregnancyBlocks } from "./programme-review";

const LIBRARY_IDS: ReadonlySet<string> = new Set(EXERCISES.map((exercise) => exercise.id));

/** Whether your training needs are set up (and when you confirmed them), and any conversation in progress. */
export async function loadSetupState(): Promise<{ hasProfile: boolean; confirmedAt?: string; draft?: NeedsConversationDraft }> {
  const [profile, draft] = await Promise.all([getNeedsProfile(), getNeedsConversationDraft()]);
  return { hasProfile: profile !== undefined, confirmedAt: profile?.confirmedAt, draft };
}

/** Keeps your place, so you can pick up where you left off on any device. */
export async function saveConversationDraft(draft: NeedsConversationDraft): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await saveNeedsConversationDraft(draft);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Couldn't keep your place" };
  }
}

/** Picks the conversation back up from Home's "carry on" prompt. */
export async function resumeConversation(): Promise<void> {
  const draft = await getNeedsConversationDraft();
  if (draft) await saveNeedsConversationDraft({ ...draft, paused: false });
}

/** Starts the conversation again from the first question. */
export async function restartConversation(): Promise<void> {
  await clearNeedsConversationDraft();
}

/**
 * "Recommend one for me" on the session-length question (2026-12-23,
 * coordinator relaying a red post-it): derived from the engine, from the
 * answers already given, not a new rule — see `recommendSessionMinutes`
 * (packages/domain). Asked after everything it depends on, so by the time
 * this step is reached the answers it needs are already there; if they
 * somehow aren't, this reports the plain, honest fallback rather than
 * guessing.
 *
 * Pregnant or post-natal (/code-review, 2026-12-23) skips generating
 * anything here too, same as the review screen's own `pregnancyBlocks` —
 * this is still "generate a programme and look at it", just for a number
 * instead of the exercises, so the same advice-instead-of-generating rule
 * applies.
 */
export async function recommendSessionLength(answers: NeedsAnswers): Promise<SessionMinutesRecommendation | { error: string }> {
  if (pregnancyBlocks(answers as NeedsProfile)) {
    return { error: "We're not generating anything while that's your answer — see the note above the pregnancy question." };
  }
  try {
    return recommendSessionMinutes(answers, EXERCISES);
  } catch {
    return { error: "Couldn't work one out from your answers yet — pick whichever feels right." };
  }
}

export type FinishConversationResult = { ok: true } | { ok: false; issues: NeedsProfileIssue[] } | { ok: false; error: string };

/**
 * Saves your answers as your training needs. The conversation then ends.
 *
 * Any question this particular run never asked (building a new programme
 * only asks the programme questions; editing your fitness profile in
 * Settings only asks the profile ones) falls back to your current saved
 * profile here, read fresh at save time — not to whatever it looked like
 * when this run started. Without this, a profile edit made elsewhere
 * (another tab, or between "Not now" and coming back) would be silently
 * reverted by a long-paused run still carrying the old answer.
 *
 * `universe` (2026-12-23, /code-review) matters here for exactly one case:
 * "build a new programme" seeds `answers` with the *whole* saved profile at
 * page load, as a display value for its own, unasked questions — not
 * because this run answered them. Without filtering to what `universe`
 * actually asks, that stale seed would win over the freshly re-fetched
 * `current` below, silently reverting a profile edit made elsewhere while
 * this run sat open. Defaults to every step (full onboarding, or Settings,
 * where every answer given really was asked this run).
 */
export async function finishConversation(answers: NeedsAnswers, universe: readonly StepId[] = STEP_IDS): Promise<FinishConversationResult> {
  const current = await getNeedsProfile();
  const askedFields = new Set(universe.map((id) => conversationStep(id).field).filter((field): field is keyof NeedsAnswers => field !== undefined));
  // preferredDays no longer has a question of its own — it's answered together with
  // daysPerWeek on the combined days question (2026-12-23), so it's asked whenever that is.
  if (askedFields.has("daysPerWeek")) askedFields.add("preferredDays");
  const scopedAnswers = current
    ? (Object.fromEntries(Object.entries(answers).filter(([field]) => askedFields.has(field as keyof NeedsAnswers))) as NeedsAnswers)
    : answers;
  const result = profileFromAnswers(current ? { ...current, ...scopedAnswers } : answers, LIBRARY_IDS);
  if (!result.profile) return { ok: false, issues: result.issues };
  try {
    await saveNeedsProfile(result.profile);
    return { ok: true };
  } catch (error) {
    if (error instanceof NeedsProfileValidationError) return { ok: false, issues: error.issues };
    return { ok: false, error: error instanceof Error ? error.message : "Couldn't save your training needs" };
  }
}
