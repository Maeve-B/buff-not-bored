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
  EXERCISES,
  NeedsProfileValidationError,
  profileFromAnswers,
  type NeedsAnswers,
  type NeedsConversationDraft,
  type NeedsProfileIssue,
} from "@buff-not-bored/domain";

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
 */
export async function finishConversation(answers: NeedsAnswers): Promise<FinishConversationResult> {
  const current = await getNeedsProfile();
  const result = profileFromAnswers(current ? { ...current, ...answers } : answers, LIBRARY_IDS);
  if (!result.profile) return { ok: false, issues: result.issues };
  try {
    await saveNeedsProfile(result.profile);
    return { ok: true };
  } catch (error) {
    if (error instanceof NeedsProfileValidationError) return { ok: false, issues: error.issues };
    return { ok: false, error: error instanceof Error ? error.message : "Couldn't save your training needs" };
  }
}
