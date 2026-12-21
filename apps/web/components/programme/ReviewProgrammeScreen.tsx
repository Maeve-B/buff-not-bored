"use client";

/**
 * Review a generated programme before it becomes yours (S-013). Proposed,
 * not designed: a plain working skeleton for this design-first screen.
 * "Regenerate" re-runs the generator against the same profile — since it's
 * deterministic (S-011), that gives back the same programme unless your
 * training needs have changed in the meantime.
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PresetProgramme } from "@buff-not-bored/domain";
import { acceptGeneratedProgramme, generateProgrammeForReview } from "@/lib/actions/programme-review";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function ReviewProgrammeScreen({
  programme: initialProgramme,
  exerciseNames,
}: {
  programme: PresetProgramme;
  exerciseNames: Record<string, string>;
}) {
  const router = useRouter();
  const [programme, setProgramme] = useState(initialProgramme);
  const [busy, setBusy] = useState<"accept" | "regenerate" | null>(null);
  const [error, setError] = useState<string>();
  const [accepted, setAccepted] = useState(false);

  async function regenerate() {
    setBusy("regenerate");
    setError(undefined);
    try {
      const result = await generateProgrammeForReview();
      if (result.ok) setProgramme(result.programme);
      else setError(result.error);
    } catch {
      setError("Couldn't regenerate just now. Try again in a moment.");
    } finally {
      setBusy(null);
    }
  }

  async function accept() {
    setBusy("accept");
    setError(undefined);
    try {
      const result = await acceptGeneratedProgramme();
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
          <ul className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
            {session.slots.map((slot, index) => (
              <li key={`${slot.exerciseId}-${index}`}>
                {exerciseNames[slot.exerciseId] ?? slot.exerciseId} — {slot.sets}×
                {slot.reps ? `${slot.reps.min}-${slot.reps.max}` : slot.seconds ? `${slot.seconds.min}-${slot.seconds.max}s` : ""}
              </li>
            ))}
          </ul>
        </Card>
      ))}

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
