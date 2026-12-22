"use client";

/**
 * Home's starting screen for someone with no training needs saved yet
 * (S-015). Structure proposed from Maeve's screenshot (2026-12-22) — our
 * own styling, not the screenshot's visual design, per her note. Design-
 * first (Home, onboarding): a working skeleton only.
 *
 * Picking one of the three real generator goals pre-fills "goal" and
 * "days a week" into the existing one-question-at-a-time setup
 * (needs-conversation.ts) and carries on from there — the generator also
 * needs your equipment, experience and so on, so this can't build a
 * programme on its own. Circuits needs no setup at all: it's a fixed
 * preset, not something the generator produces, so it goes straight to
 * the Circuit workout instead.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_DAYS_PER_WEEK, MIN_DAYS_PER_WEEK, NEEDS_GOALS, nextStepId, type NeedsGoal } from "@buff-not-bored/domain";
import { saveConversationDraft } from "@/lib/actions/needs-conversation";
import { GOAL_LABELS } from "@/lib/needs-labels";
import { Button } from "../ui/Button";

const DAY_CHOICES = Array.from({ length: MAX_DAYS_PER_WEEK - MIN_DAYS_PER_WEEK + 1 }, (_, i) => MIN_DAYS_PER_WEEK + i);

type Choice = NeedsGoal | "circuit";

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

export function StartScreen() {
  const router = useRouter();
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const [days, setDays] = useState<number | undefined>(undefined);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);

  const isGoal = choice !== undefined && choice !== "circuit";

  async function buildProgramme() {
    if (!isGoal || days === undefined) return;
    setStarting(true);
    setError(false);
    const answers = { goal: choice, daysPerWeek: days };
    try {
      const result = await saveConversationDraft({ answers, stepId: nextStepId("goal", answers), answered: ["goal"], paused: false });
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

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-accent-600">Buff, Not Bored</p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">What would feel good to be good at?</h1>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {NEEDS_GOALS.map((goal) => (
          <ChoiceChip key={goal} pressed={choice === goal} onClick={() => setChoice(goal)}>
            {GOAL_LABELS[goal]}
          </ChoiceChip>
        ))}
        <ChoiceChip pressed={choice === "circuit"} onClick={() => setChoice("circuit")}>
          Circuits
        </ChoiceChip>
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

      {choice === "circuit" ? (
        <Link href="/circuit">
          <Button size="lg" className="w-full">
            Start Circuit
          </Button>
        </Link>
      ) : (
        <div>
          <Button size="lg" className="w-full" disabled={!isGoal || days === undefined || starting} onClick={buildProgramme}>
            {starting ? "Starting…" : "Build my programme"}
          </Button>
          <p className="mt-2 text-center text-xs text-slate-500">
            We&apos;ll ask a few more quick questions — your equipment, experience and so on — then build your programme.
          </p>
          {error && <p className="mt-2 text-center text-xs text-red-600">Couldn&apos;t start just now. Try again in a moment.</p>}
        </div>
      )}
    </div>
  );
}
