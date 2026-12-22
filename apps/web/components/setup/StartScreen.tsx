"use client";

/**
 * Home's starting screen for someone with no training needs saved yet
 * (S-015), also reachable as "Build a new programme" once you already have
 * one (S-020). Visual style follows Maeve's screenshot (2026-12-22) — dark
 * sky hero, line figure, dark pills, orange button — scoped to this screen
 * only, not the rest of the app's light theme. The choices themselves use
 * our own programme names (Get stronger / Build muscle / General fitness /
 * Circuits), per Maeve's "plug in the names of our programs" note, rather
 * than the screenshot's own wording. Design-first (Home, onboarding): a
 * working skeleton.
 *
 * Two ways in:
 * - Tap a goal chip, then days a week — pre-fills "goal" into the existing
 *   one-question-at-a-time setup (needs-conversation.ts) and carries on.
 * - Type free text ("Or say it your way"). Our own code (free-text-setup.ts,
 *   no outside AI) reads what it can — it never silently assumes a goal,
 *   injury or anything else: it shows what it understood first, and
 *   anything missing or unclear still gets asked, one question at a time,
 *   in the same conversation (every pre-filled answer is shown again there
 *   for you to confirm or change).
 *
 * Circuits needs no setup at all: it's a fixed preset, not something the
 * generator produces, so it goes straight to the Circuit workout instead.
 * The generator only builds full-body sessions today (2–4 days a week);
 * a 5-day option would need a real split, which is later, planned work
 * (ROADMAP R-02), so days are capped at 4 here, same as the rest of the app.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  MAX_DAYS_PER_WEEK,
  MIN_DAYS_PER_WEEK,
  NEEDS_GOALS,
  nextStepId,
  parseFreeTextSetup,
  type LibraryExerciseRef,
  type NeedsAnswers,
  type NeedsGoal,
  type StepId,
} from "@buff-not-bored/domain";
import { saveConversationDraft } from "@/lib/actions/needs-conversation";
import { GOAL_LABELS } from "@/lib/needs-labels";

const DAY_CHOICES = Array.from({ length: MAX_DAYS_PER_WEEK - MIN_DAYS_PER_WEEK + 1 }, (_, i) => MIN_DAYS_PER_WEEK + i);

type Choice = NeedsGoal | "circuit";

/** A simple original line figure, in the spirit of the screenshot's drawing — not a copy of it. */
function SeatedFigure() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="100" cy="28" r="14" />
      <path d="M100 42 C92 58 86 66 70 74 C58 80 50 92 50 100" />
      <path d="M100 42 C108 58 114 66 130 74 C142 80 150 92 150 100" />
      <path d="M70 74 C76 80 92 80 100 72" />
      <path d="M50 100 C70 108 130 108 150 100" />
    </svg>
  );
}

function ChoiceChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold ${pressed ? "bg-white text-indigo-950" : "bg-indigo-800 text-white"}`}
    >
      {children}
    </button>
  );
}

export function StartScreen({ exercises = [], backHref }: { exercises?: LibraryExerciseRef[]; backHref?: string }) {
  const router = useRouter();
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const [days, setDays] = useState<number | undefined>(undefined);
  const [freeText, setFreeText] = useState("");
  const [understood, setUnderstood] = useState<ReturnType<typeof parseFreeTextSetup> | undefined>(undefined);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);
  const stuckTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(stuckTimer.current), []);

  const isGoal = choice !== undefined && choice !== "circuit";

  function pickGoal(goal: NeedsGoal) {
    setUnderstood(undefined);
    setChoice(goal);
  }

  function pickCircuit() {
    setUnderstood(undefined);
    setChoice("circuit");
  }

  async function start(answers: NeedsAnswers, stepId: StepId, answered: StepId[]) {
    setStarting(true);
    setError(false);
    try {
      const result = await saveConversationDraft({ answers, stepId, answered, paused: false });
      if (result.ok) {
        router.refresh();
        // router.refresh() swaps this screen out once the next page has
        // loaded. If that hasn't happened shortly, don't leave you stuck on
        // "Starting…" with no way forward — let you try again.
        clearTimeout(stuckTimer.current);
        stuckTimer.current = setTimeout(() => {
          setStarting(false);
          setError(true);
        }, 6000);
        return;
      }
    } catch {
      // falls through to the error state below
    }
    setStarting(false);
    setError(true);
  }

  async function buildFromChip() {
    if (!isGoal || days === undefined) return;
    const answers = { goal: choice, daysPerWeek: days };
    await start(answers, nextStepId("goal", answers), ["goal"]);
  }

  function readFreeText() {
    if (freeText.trim().length === 0) return;
    setUnderstood(parseFreeTextSetup(freeText, exercises));
  }

  async function continueFromFreeText() {
    if (!understood) return;
    // Starts at the very first question: anything already understood shows pre-filled there, for you to confirm or change — nothing is saved on your say-so alone.
    await start(understood.answers, "goal", []);
  }

  return (
    <div className="-m-4 min-h-screen bg-indigo-950 text-white sm:m-0 sm:rounded-3xl">
      {backHref && (
        <Link href={backHref} className="flex items-center gap-2 px-4 pt-4 text-sm font-semibold text-white">
          <span aria-hidden="true">←</span> New programme
        </Link>
      )}

      <div className="overflow-hidden bg-gradient-to-b from-indigo-950 via-indigo-800 to-rose-200 px-6 pb-6 pt-8">
        <div className="flex justify-center">
          <SeatedFigure />
        </div>
      </div>

      <div className="flex flex-col gap-8 px-6 pb-10 pt-6">
        <h1 className="text-left text-2xl font-extrabold leading-tight text-white">What would feel good to be good at?</h1>

        <div className="flex flex-wrap gap-2">
          {NEEDS_GOALS.map((goal) => (
            <ChoiceChip key={goal} pressed={choice === goal} onClick={() => pickGoal(goal)}>
              {GOAL_LABELS[goal]}
            </ChoiceChip>
          ))}
          <ChoiceChip pressed={choice === "circuit"} onClick={pickCircuit}>
            Circuits
          </ChoiceChip>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-bold text-indigo-200">Or say it your way</h2>
          <textarea
            value={freeText}
            onChange={(e) => {
              setFreeText(e.target.value);
              setUnderstood(undefined);
            }}
            placeholder="Three days a week, dumbbells, absolutely no burpees"
            rows={2}
            className="w-full rounded-xl border border-indigo-700 bg-indigo-900 p-3 text-sm text-white placeholder-indigo-400"
          />
          {freeText.trim().length > 0 && !understood && (
            <button
              type="button"
              onClick={readFreeText}
              className="mt-2 rounded-xl border border-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              What did you catch?
            </button>
          )}
          {understood && (
            <div className="mt-3 rounded-xl border border-indigo-700 bg-indigo-900 p-3 text-sm text-indigo-100">
              {understood.understood.length > 0 ? (
                <>
                  <p className="font-semibold text-white">Here&apos;s what we caught:</p>
                  <ul className="mt-1 list-disc pl-5">
                    {understood.understood.map((item) => (
                      <li key={item.field}>{item.summary}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-indigo-300">We&apos;ll ask about anything else, one question at a time.</p>
                </>
              ) : (
                <p>We didn&apos;t catch anything specific there — no problem, we&apos;ll just ask you directly.</p>
              )}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={starting}
                  onClick={continueFromFreeText}
                  className="rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 px-4 py-2 text-sm font-bold text-indigo-950 disabled:opacity-50"
                >
                  {starting ? "Starting…" : "Continue"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUnderstood(undefined);
                    setFreeText("");
                  }}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-indigo-200"
                >
                  Start over
                </button>
              </div>
            </div>
          )}
        </div>

        {isGoal && (
          <div>
            <h2 className="mb-2 text-sm font-bold text-indigo-200">Days a week</h2>
            <div className="flex gap-2">
              {DAY_CHOICES.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={days === n}
                  onClick={() => setDays(n)}
                  className={`h-11 flex-1 rounded-xl text-sm font-semibold ${days === n ? "bg-white text-indigo-950" : "bg-indigo-800 text-white"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {choice === "circuit" ? (
          <Link
            href="/circuit"
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 px-6 py-4 text-center text-base font-bold text-indigo-950"
          >
            Start Circuit
          </Link>
        ) : isGoal ? (
          <div>
            <button
              type="button"
              disabled={days === undefined || starting}
              onClick={buildFromChip}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 px-6 py-4 text-base font-bold text-indigo-950 disabled:opacity-50"
            >
              {starting ? "Starting…" : "Build my programme"}
            </button>
            <p className="mt-2 text-xs text-indigo-300">
              We&apos;ll ask a few more quick questions — your equipment, experience and so on — then build your programme.
            </p>
          </div>
        ) : null}
        {error && <p className="text-xs text-rose-300">Couldn&apos;t start just now. Try again in a moment.</p>}
      </div>
    </div>
  );
}
