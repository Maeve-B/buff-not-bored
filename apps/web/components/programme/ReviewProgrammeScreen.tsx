"use client";

/**
 * Review a generated programme before it becomes yours (S-013). Proposed,
 * not designed: a plain working skeleton for this design-first screen.
 * "Regenerate" re-runs the generator against the same profile — since it's
 * deterministic (S-011), that gives back the same programme unless your
 * training needs have changed in the meantime.
 *
 * "Swap" (S-014) lets you replace one slot before accepting. Swaps are
 * tracked by comparing the current, edited programme against `base` (the
 * programme as the generator last produced it) slot-by-slot, rather than
 * accumulating a log of clicks — so re-swapping the same slot twice just
 * changes what it's compared against, with nothing left over to
 * double-apply. `accept()` sends each swap as an intent (which exercise
 * you picked); the server decides whether it's actually valid and applies
 * it, rather than trusting whatever this screen displays (CLAUDE.md rule 2).
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PresetProgramme } from "@buff-not-bored/domain";
import { acceptGeneratedProgramme, generateProgrammeForReview, getSwapCandidatesForReview, type SlotSwap } from "@/lib/actions/programme-review";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type SwapTarget = { sessionId: string; exerciseId: string };

function swapsFromDiff(base: PresetProgramme, current: PresetProgramme): SlotSwap[] {
  const swaps: SlotSwap[] = [];
  for (const baseSession of base.sessions) {
    const currentSession = current.sessions.find((session) => session.id === baseSession.id);
    if (!currentSession) continue;
    baseSession.slots.forEach((baseSlot, index) => {
      const currentExerciseId = currentSession.slots[index]?.exerciseId;
      if (currentExerciseId && currentExerciseId !== baseSlot.exerciseId) {
        swaps.push({ sessionId: baseSession.id, exerciseId: baseSlot.exerciseId, newExerciseId: currentExerciseId });
      }
    });
  }
  return swaps;
}

export function ReviewProgrammeScreen({
  programme: initialProgramme,
  exerciseNames,
}: {
  programme: PresetProgramme;
  exerciseNames: Record<string, string>;
}) {
  const router = useRouter();
  const [base, setBase] = useState(initialProgramme);
  const [programme, setProgramme] = useState(initialProgramme);
  const [busy, setBusy] = useState<"accept" | "regenerate" | "swap" | null>(null);
  const [error, setError] = useState<string>();
  const [accepted, setAccepted] = useState(false);
  const [swapTarget, setSwapTarget] = useState<SwapTarget>();
  const [swapCandidates, setSwapCandidates] = useState<{ id: string; name: string }[]>();

  async function regenerate() {
    setBusy("regenerate");
    setError(undefined);
    try {
      const result = await generateProgrammeForReview();
      if (result.ok) {
        setBase(result.programme);
        setProgramme(result.programme);
        // A swap picker open against the old programme would be stale — close it.
        closeSwapPicker();
      } else {
        setError(result.error);
      }
    } catch {
      setError("Couldn't regenerate just now. Try again in a moment.");
    } finally {
      setBusy(null);
    }
  }

  /** The exercise this slot started as (before any swap), for the given session/position — what the server's candidate lookup needs, since it always checks against a freshly generated `base`. */
  function originalExerciseIdFor(sessionId: string, slotIndex: number): string | undefined {
    return base.sessions.find((session) => session.id === sessionId)?.slots[slotIndex]?.exerciseId;
  }

  async function openSwapPicker(sessionId: string, slotIndex: number) {
    const exerciseId = originalExerciseIdFor(sessionId, slotIndex);
    if (!exerciseId) return;
    setSwapTarget({ sessionId, exerciseId });
    setSwapCandidates(undefined);
    setError(undefined);
    setBusy("swap");
    try {
      // Swaps already made on *other* slots this session, so this slot's
      // candidates correctly exclude whatever they've already picked too.
      const otherSwaps = swapsFromDiff(base, programme).filter((swap) => swap.exerciseId !== exerciseId);
      const result = await getSwapCandidatesForReview(sessionId, exerciseId, otherSwaps);
      if (result.ok) setSwapCandidates(result.candidates);
      else setError(result.error);
    } catch {
      setError("Couldn't look up alternatives just now. Try again in a moment.");
    } finally {
      setBusy(null);
    }
  }

  function closeSwapPicker() {
    setSwapTarget(undefined);
    setSwapCandidates(undefined);
  }

  function chooseSwap(newExerciseId: string) {
    if (!swapTarget) return;
    const { sessionId, exerciseId } = swapTarget;
    setProgramme((current) => ({
      ...current,
      sessions: current.sessions.map((session) =>
        session.id !== sessionId
          ? session
          : {
              ...session,
              slots: session.slots.map((slot, index) =>
                originalExerciseIdFor(sessionId, index) === exerciseId ? { ...slot, exerciseId: newExerciseId } : slot,
              ),
            },
      ),
    }));
    closeSwapPicker();
  }

  async function accept() {
    setBusy("accept");
    setError(undefined);
    try {
      const result = await acceptGeneratedProgramme(swapsFromDiff(base, programme));
      if (result.ok) {
        setAccepted(true);
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch {
      setError("Couldn't accept just now. Try again in a moment.");
    } finally {
      setBusy(null);
    }
  }

  if (accepted) {
    return (
      <Card className="p-6">
        <p className="text-lg font-bold text-slate-900">This is your programme now.</p>
        <p className="mt-1 text-sm text-slate-600">Strength will run it from your next session.</p>
        <Button size="lg" className="mt-4 w-full" onClick={() => router.push("/strength")}>
          Go to Strength
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4">
        <h2 className="text-base font-bold text-slate-900">{programme.name}</h2>
        <p className="mt-1 text-sm text-slate-600">{programme.sessions.length} sessions a week</p>
      </Card>

      {programme.sessions.map((session) => (
        <Card key={session.id} className="p-4">
          <h3 className="text-sm font-bold text-slate-900">
            {session.dayLabel} · {session.focus}
          </h3>
          <ul className="mt-2 flex flex-col gap-2 text-sm text-slate-700">
            {session.slots.map((slot, index) => (
              <li key={`${index}`} className="flex items-center justify-between gap-2">
                <span>
                  {exerciseNames[slot.exerciseId] ?? slot.exerciseId} — {slot.sets}×
                  {slot.reps ? `${slot.reps.min}-${slot.reps.max}` : slot.seconds ? `${slot.seconds.min}-${slot.seconds.max}s` : ""}
                </span>
                <Button variant="outline" className="h-8 px-3 text-xs" onClick={() => openSwapPicker(session.id, index)} disabled={busy !== null}>
                  Swap
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      ))}

      {swapTarget && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Swap {exerciseNames[swapTarget.exerciseId] ?? swapTarget.exerciseId} for…</h3>
            <button type="button" className="text-sm text-slate-500" onClick={closeSwapPicker}>
              Cancel
            </button>
          </div>
          {busy === "swap" && <p className="mt-2 text-sm text-slate-600">Looking for alternatives…</p>}
          {swapCandidates && swapCandidates.length === 0 && <p className="mt-2 text-sm text-slate-600">No valid alternatives — nothing else fits your equipment and limits here.</p>}
          {swapCandidates && swapCandidates.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1">
              {swapCandidates.map((candidate) => (
                <li key={candidate.id}>
                  <button type="button" className="w-full rounded px-2 py-1 text-left text-sm text-slate-700 hover:bg-slate-100" onClick={() => chooseSwap(candidate.id)}>
                    {candidate.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {programme.explanations && programme.explanations.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-bold text-slate-900">Why this programme</h3>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-sm text-slate-700">
            {programme.explanations.map((explanation, index) => (
              <li key={index}>{explanation}</li>
            ))}
          </ul>
        </Card>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={regenerate} disabled={busy !== null}>
          {busy === "regenerate" ? "Regenerating…" : "Regenerate"}
        </Button>
        <Button className="flex-1" onClick={accept} disabled={busy !== null}>
          {busy === "accept" ? "Accepting…" : "Accept"}
        </Button>
      </div>
    </div>
  );
}
