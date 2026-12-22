"use client";

import { formatSetsAndRange } from "@/lib/format";
import { strengthSessionPlan } from "@/lib/strength-service";
import { useStrengthStore } from "@/lib/strength-store";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { LastTimeNudge } from "./LastTimeNudge";

/**
 * The session due next in your active programme (S-012), with a picker for
 * any of its sessions (D-011). Proposed, not designed: the picker is part
 * of the design-first set-logging flow.
 *
 * `offerLightDay`/`suggestProfessional` come from today's check-in (S-018,
 * §6.6) — plain suggestions only, never applied on their own (§3.3). Pain
 * swaps are already baked into `session` by the store (`applyPainRegions`);
 * `painSwaps` is only read here to explain which slots changed and why.
 */
export function StrengthOverview({ offerLightDay = false, suggestProfessional = false }: { offerLightDay?: boolean; suggestProfessional?: boolean }) {
  const programme = useStrengthStore((s) => s.programme);
  const session = useStrengthStore((s) => s.session);
  const sessionId = useStrengthStore((s) => s.sessionId);
  const isLightDay = useStrengthStore((s) => s.isLightDay);
  const painSwaps = useStrengthStore((s) => s.painSwaps);
  const chooseSession = useStrengthStore((s) => s.chooseSession);
  const toggleLightDay = useStrengthStore((s) => s.toggleLightDay);
  const startWorkout = useStrengthStore((s) => s.startWorkout);
  const standalone = useStrengthStore((s) => s.standalone);

  const plan = strengthSessionPlan(programme, sessionId);
  const totalSets = session.exercises.reduce((sum, se) => sum + se.sets.length, 0);
  const swapReasonByExerciseId = new Map(painSwaps.map((swap) => [swap.toExerciseId, swap.reason]));

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-6 text-center">
        {/* Started on its own from the Workouts tab (S-023): no programme name, day, or day picker — it's not part of any rotation. */}
        {!standalone && <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">{programme.name}</p>}
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">{standalone ? plan.focus : plan.dayLabel}</h1>
        {!standalone && <p className="text-lg font-semibold text-slate-700">{plan.focus}</p>}
        <p className="mt-1 text-slate-500">
          {session.exercises.length} exercises · {totalSets} sets
        </p>

        {!standalone && (
          <div
            role="group"
            aria-label="Choose a session"
            className="mt-4 grid gap-2"
            style={{ gridTemplateColumns: `repeat(${programme.sessions.length}, minmax(0, 1fr))` }}
          >
            {programme.sessions.map((option) => {
              const selected = option.id === sessionId;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseSession(option.id)}
                  className={`truncate rounded-lg border px-1 py-2 text-xs font-semibold ${
                    selected ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-600 active:bg-slate-100"
                  }`}
                >
                  {option.dayLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Proposed, not designed (§6.6) — a working skeleton only. */}
        {offerLightDay && !isLightDay && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-left text-sm text-amber-800">
            Today's check-in sounded tough. Want to make it a light day?
          </p>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={isLightDay}
          onClick={toggleLightDay}
          className={`mt-4 w-full rounded-lg border px-3 py-2 text-sm font-semibold ${
            isLightDay ? "border-accent-600 bg-accent-50 text-accent-700" : "border-slate-200 text-slate-600 active:bg-slate-100"
          }`}
        >
          Light day {isLightDay ? "on" : "off"}
        </button>

        {suggestProfessional && (
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-left text-sm text-slate-600">
            You've reported this pain a few times now — might be worth getting it looked at by a professional. We can't tell you what's wrong, just that it keeps coming up.
          </p>
        )}

        <Button size="lg" onClick={startWorkout} className="mt-4 w-full">
          Start Workout
        </Button>
      </Card>

      <Card className="p-4">
        <ul className="flex flex-col divide-y divide-slate-100">
          {session.exercises.map((se) => {
            const swapReason = swapReasonByExerciseId.get(se.exercise.id);
            return (
              <li key={se.exercise.id} className="flex flex-col gap-1 py-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-slate-800">
                    {se.exercise.name}
                    {se.supersetGroup && <span className="ml-2 text-xs font-bold uppercase text-accent-700">superset</span>}
                    <LastTimeNudge strengthExercise={se} compact />
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-500">{formatSetsAndRange(se)}</span>
                </div>
                {swapReason && <span className="text-xs text-amber-700">{swapReason}</span>}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
