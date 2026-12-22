"use client";

/**
 * Home's starting screen for someone with no training needs saved yet
 * (S-015), also reachable as "Build a new programme" once you already have
 * one (S-020). Structure and wording follow Maeve's screenshot (2026-12-22);
 * still our own styling underneath, not a pixel copy. Design-first (Home,
 * onboarding): a working skeleton.
 *
 * Two ways in:
 * - Tap a goal chip, then days a week — pre-fills "goal" (and "emphasis"
 *   for the pull-up chip) into the existing one-question-at-a-time setup
 *   (needs-conversation.ts) and carries on from there.
 * - Type free text ("Or say it your way"). Our own code (free-text-setup.ts,
 *   no outside AI) reads what it can — it never silently assumes a goal,
 *   injury or anything else: it shows what it understood first, and
 *   anything missing or unclear still gets asked, one question at a time,
 *   in the same conversation (every pre-filled answer is shown again there
 *   for you to confirm or change). The screenshot's goal chips don't cover
 *   "build muscle" — free text does (type "build muscle").
 *
 * Circuits needs no setup at all: it's a fixed preset, not something the
 * generator produces, so it goes straight to the Circuit workout instead.
 * The generator only builds full-body sessions today (2–4 days a week);
 * a 5-day option would need a real split, which is later, planned work
 * (ROADMAP R-02), so days are capped at 4 here, same as the rest of the app.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  MAX_DAYS_PER_WEEK,
  MIN_DAYS_PER_WEEK,
  nextStepId,
  parseFreeTextSetup,
  type LibraryExerciseRef,
  type NeedsAnswers,
  type StepId,
} from "@buff-not-bored/domain";
import { saveConversationDraft } from "@/lib/actions/needs-conversation";
import { Button } from "../ui/Button";

const DAY_CHOICES = Array.from({ length: MAX_DAYS_PER_WEEK - MIN_DAYS_PER_WEEK + 1 }, (_, i) => MIN_DAYS_PER_WEEK + i);

interface GoalChip {
  label: string;
  answers: NeedsAnswers;
}

/** Matches the screenshot's chips. It has no "build muscle" chip — free text covers that instead. */
const GOAL_CHIPS: GoalChip[] = [
  { label: "My first pull-up", answers: { goal: "strength", emphasis: "pull_up" } },
  { label: "Feel stronger", answers: { goal: "strength" } },
  { label: "Ease back in", answers: { goal: "general_fitness" } },
];

type Choice = { kind: "circuit" } | { kind: "goal"; chip: GoalChip };

function ChoiceChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-semibold ${
        pressed ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

export function StartScreen({ exercises = [] }: { exercises?: LibraryExerciseRef[] }) {
  const router = useRouter();
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const [days, setDays] = useState<number | undefined>(undefined);
  const [freeText, setFreeText] = useState("");
  const [understood, setUnderstood] = useState<ReturnType<typeof parseFreeTextSetup> | undefined>(undefined);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);

  const isGoal = choice?.kind === "goal";

  function pickChip(chip: GoalChip) {
    setUnderstood(undefined);
    setChoice({ kind: "goal", chip });
  }

  function pickCircuit() {
    setUnderstood(undefined);
    setChoice({ kind: "circuit" });
  }

  async function start(answers: NeedsAnswers, stepId: StepId, answered: StepId[]) {
    setStarting(true);
    setError(false);
    try {
      const result = await saveConversationDraft({ answers, stepId, answered, paused: false });
      if (result.ok) {
        router.refresh();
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
    const answers = { ...choice.chip.answers, daysPerWeek: days };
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
    <div className="flex flex-col gap-8">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950 via-indigo-900 to-amber-100 px-6 py-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-200">Buff, Not Bored</p>
        <h1 className="mt-2 text-2xl font-extrabold text-white">What would feel good to be good at?</h1>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {GOAL_CHIPS.map((chip) => (
          <ChoiceChip key={chip.label} pressed={isGoal && choice.chip.label === chip.label} onClick={() => pickChip(chip)}>
            {chip.label}
          </ChoiceChip>
        ))}
        <ChoiceChip pressed={choice?.kind === "circuit"} onClick={pickCircuit}>
          Just less bored
        </ChoiceChip>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-bold text-slate-700">Or say it your way</h2>
        <textarea
          value={freeText}
          onChange={(e) => {
            setFreeText(e.target.value);
            setUnderstood(undefined);
          }}
          placeholder="Three days a week, dumbbells, absolutely no burpees"
          rows={2}
          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900"
        />
        {freeText.trim().length > 0 && !understood && (
          <Button variant="outline" size="md" className="mt-2" onClick={readFreeText}>
            What did you catch?
          </Button>
        )}
        {understood && (
          <div className="mt-3 rounded-xl border border-accent-200 bg-accent-50 p-3 text-sm text-accent-900">
            {understood.understood.length > 0 ? (
              <>
                <p className="font-semibold">Here&apos;s what we caught:</p>
                <ul className="mt-1 list-disc pl-5">
                  {understood.understood.map((item) => (
                    <li key={item.field}>{item.summary}</li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-accent-700">We&apos;ll ask about anything else, one question at a time.</p>
              </>
            ) : (
              <p>We didn&apos;t catch anything specific there — no problem, we&apos;ll just ask you directly.</p>
            )}
            <div className="mt-3 flex gap-2">
              <Button size="md" disabled={starting} onClick={continueFromFreeText}>
                {starting ? "Starting…" : "Continue"}
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={() => {
                  setUnderstood(undefined);
                  setFreeText("");
                }}
              >
                Start over
              </Button>
            </div>
          </div>
        )}
      </div>

      {isGoal && (
        <div>
          <h2 className="mb-2 text-center text-sm font-bold uppercase tracking-wide text-slate-500">Days a week</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {DAY_CHOICES.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={days === n}
                onClick={() => setDays(n)}
                className={`h-11 w-11 rounded-xl border text-sm font-semibold ${
                  days === n ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-800"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {choice?.kind === "circuit" ? (
        <Link href="/circuit">
          <Button size="lg" className="w-full">
            Start Circuit
          </Button>
        </Link>
      ) : isGoal ? (
        <div>
          <Button size="lg" className="w-full" disabled={days === undefined || starting} onClick={buildFromChip}>
            {starting ? "Starting…" : "Build my programme"}
          </Button>
          <p className="mt-2 text-center text-xs text-slate-500">
            We&apos;ll ask a few more quick questions — your equipment, experience and so on — then build your programme.
          </p>
        </div>
      ) : null}
      {error && <p className="text-center text-xs text-red-600">Couldn&apos;t start just now. Try again in a moment.</p>}
    </div>
  );
}
