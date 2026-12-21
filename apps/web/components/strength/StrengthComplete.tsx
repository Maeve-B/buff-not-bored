"use client";

/**
 * "Two hard sessions in a row" (S-019, spec §6.6, §7.3) lives here, since
 * the spec's own screens for it are "Strength summary and the next
 * session" — this is the summary half. Barebones, per Maeve (2026-12-21):
 * a working skeleton, not a styled pass, and only a device-local stand-in
 * for the set-feedback field (lib/exercise-feedback.ts) since real set-level
 * feedback has no schema or design yet (CLAUDE.md's "set logging" design-
 * first item) — see DECISIONS.md D-029.
 */

import { assessReadiness, countCompletedSets, hasConsecutiveHardFeedback, isSetLogged, type Feedback, type RepeatedFailureChoice } from "@buff-not-bored/domain";
import Link from "next/link";
import { useState } from "react";
import {
  clearExerciseFeedback,
  getRecentExerciseFeedback,
  markFeedbackGivenThisSession,
  recordExerciseFeedback,
  wasFeedbackGivenThisSession,
} from "@/lib/exercise-feedback";
import { formatDurationMinutes, formatReadiness } from "@/lib/format";
import { useStrengthStore } from "@/lib/strength-store";
import { useWeightUnit } from "@/lib/weight-unit";
import { SaveStatusNote } from "../SaveStatusNote";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

const FEEDBACK_LABELS: Record<Feedback, string> = { easy: "Easy", good: "Good", hard: "Hard", too_hard: "Too hard", failed: "Failed" };
const CHOICE_LABELS: Record<RepeatedFailureChoice, { label: string; note: string }> = {
  hold: { label: "Hold", note: "Noted — keep the same weight and reps next time." },
  reduce: { label: "Reduce", note: "Noted — bring the weight down a little next time you do this one." },
  swap: { label: "Swap", note: "Noted — worth picking a different exercise for this slot next time." },
};

export function StrengthComplete() {
  const session = useStrengthStore((s) => s.session);
  const startedAt = useStrengthStore((s) => s.startedAt);
  const completedAt = useStrengthStore((s) => s.completedAt);
  const startNewWorkout = useStrengthStore((s) => s.startNewWorkout);
  const saveStatus = useStrengthStore((s) => s.saveStatus);
  const saveError = useStrengthStore((s) => s.saveError);

  const unit = useWeightUnit();
  const { completed, total } = countCompletedSets(session);
  const durationMs = (completedAt ?? Date.now()) - (startedAt ?? completedAt ?? Date.now());

  // Identifies this completed session so a remount (e.g. following the
  // readiness link to an exercise page and back) can recover which
  // exercises already got feedback, instead of re-showing the picker and
  // risking a second, spurious entry in that exercise's history.
  const sessionKey = String(completedAt ?? startedAt ?? 0);

  const [recordedFeedback, setRecordedFeedback] = useState<Record<string, Feedback>>(() => {
    const initial: Record<string, Feedback> = {};
    for (const se of session.exercises) {
      const exerciseId = se.exercise.id;
      if (wasFeedbackGivenThisSession(exerciseId, sessionKey)) {
        const history = getRecentExerciseFeedback(exerciseId);
        const last = history[history.length - 1];
        if (last) initial[exerciseId] = last;
      }
    }
    return initial;
  });
  const [resolvedChoice, setResolvedChoice] = useState<Record<string, RepeatedFailureChoice>>({});

  function giveFeedback(exerciseId: string, feedback: Feedback) {
    recordExerciseFeedback(exerciseId, feedback);
    markFeedbackGivenThisSession(exerciseId, sessionKey);
    setRecordedFeedback((current) => ({ ...current, [exerciseId]: feedback }));
  }

  function resolveRepeatedFailure(exerciseId: string, choice: RepeatedFailureChoice) {
    clearExerciseFeedback(exerciseId);
    setResolvedChoice((current) => ({ ...current, [exerciseId]: choice }));
  }

  // One readiness notification per exercise you logged (§7.4, D-014) — none on a light day (§6.6).
  const notifications = session.isLightDay
    ? []
    : session.exercises.flatMap((se) => {
        const readiness = assessReadiness(se);
        return readiness ? [{ se, readiness }] : [];
      });

  // Exercises you actually did a set of, for the feedback picker (S-019) below.
  const loggedExercises = session.exercises.filter((se) => se.sets.some(isSetLogged));

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Workout Complete</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Nice work 💪</h1>
        <SaveStatusNote status={saveStatus} error={saveError} />
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-2xl font-bold text-slate-900">{formatDurationMinutes(durationMs)}</p>
            <p className="text-xs text-slate-500">Duration</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {completed}/{total}
            </p>
            <p className="text-xs text-slate-500">Sets completed</p>
          </div>
        </div>
      </Card>

      {/* Proposed, not designed: plain text until the Phase 1 nudge design (design-first). */}
      {notifications.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Progress this session</h2>
          <p className="mt-1 text-xs text-slate-500">Change a weight on its exercise page whenever you choose.</p>
          <ul className="mt-3 flex flex-col gap-3">
            {notifications.map(({ se, readiness }) => {
              const { headline, detail } = formatReadiness(se, readiness, unit);
              return (
                <li key={se.exercise.id} className="flex flex-col">
                  <span className="flex items-baseline justify-between gap-3">
                    <Link href={`/exercises/${se.exercise.id}`} className="text-sm font-semibold text-slate-800 underline-offset-2 hover:underline">
                      {se.exercise.name}
                    </Link>
                    <span className={`text-sm font-semibold ${readiness.kind === "ready" ? "text-emerald-600" : "text-slate-500"}`}>
                      {headline}
                    </span>
                  </span>
                  <span className="text-xs text-slate-500">{detail}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {/* Proposed, not designed: a plain stand-in for set feedback (spec §7.1), which has no real capture UI or schema yet. One tap per exercise, not per set. */}
      {loggedExercises.length > 0 && (
        <Card className="p-4">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">How did it feel?</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {loggedExercises.map((se) => {
              const exerciseId = se.exercise.id;
              const feedback = recordedFeedback[exerciseId];
              const choice = resolvedChoice[exerciseId];
              const repeatedFailure = feedback && hasConsecutiveHardFeedback(getRecentExerciseFeedback(exerciseId));

              return (
                <li key={exerciseId} className="flex flex-col gap-2">
                  <span className="text-sm font-semibold text-slate-800">{se.exercise.name}</span>

                  {!feedback && (
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(FEEDBACK_LABELS) as Feedback[]).map((option) => (
                        <button
                          key={option}
                          type="button"
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-100"
                          onClick={() => giveFeedback(exerciseId, option)}
                        >
                          {FEEDBACK_LABELS[option]}
                        </button>
                      ))}
                    </div>
                  )}

                  {feedback && !repeatedFailure && <p className="text-xs text-slate-500">Logged as &ldquo;{FEEDBACK_LABELS[feedback]}&rdquo;.</p>}

                  {feedback && repeatedFailure && !choice && (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-800">
                        {FEEDBACK_LABELS[feedback]} two sessions running on {se.exercise.name}. What would you like to do?
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(Object.keys(CHOICE_LABELS) as RepeatedFailureChoice[]).map((option) => (
                          <button
                            key={option}
                            type="button"
                            className="rounded-lg border border-amber-400 bg-white px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                            onClick={() => resolveRepeatedFailure(exerciseId, option)}
                          >
                            {CHOICE_LABELS[option].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {choice && <p className="text-xs text-slate-500">{CHOICE_LABELS[choice].note}</p>}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Button size="lg" className="w-full" onClick={startNewWorkout}>
        Done
      </Button>
    </div>
  );
}
