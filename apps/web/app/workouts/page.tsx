import Link from "next/link";
import { presetSessionName } from "@buff-not-bored/domain";
import { formatDurationRange } from "@/lib/format";
import { getTodayWorkout, WORKOUT_NAME } from "@/lib/workout-service";
import { STRENGTH_PROGRAMME } from "@/lib/strength-service";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

/**
 * Every individual workout the app has, in one plain list (Figma: red
 * post-it on node 18:11) — proposed, not designed (no mockup yet). These
 * are the app's own built-in workouts, not whatever's in your active
 * programme right now: Strength and Home already show that. Starting one
 * from here opens the exact same workout you'd get from Strength or
 * Circuit; it's a different way in, not a different workout.
 */
export default function WorkoutsPage() {
  const circuit = getTodayWorkout();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Workouts" subtitle="Proposed, not designed — every individual workout, in one list" />

      <Card className="divide-y divide-slate-100 p-0">
        <Link href="/circuit" className="flex items-center justify-between gap-3 px-4 py-3 active:bg-slate-50">
          <span className="font-semibold text-slate-800">{WORKOUT_NAME} (Circuit)</span>
          <span className="shrink-0 text-sm text-slate-500">
            {circuit.mainExercises.length} exercises · {formatDurationRange(circuit.targetSessionDuration)}
          </span>
        </Link>

        {STRENGTH_PROGRAMME.sessions.map((session) => {
          const totalSets = session.slots.reduce((sum, slot) => sum + slot.sets, 0);
          return (
            <Link
              key={session.id}
              href={`/workouts/${session.id}`}
              className="flex items-center justify-between gap-3 px-4 py-3 active:bg-slate-50"
            >
              <span className="font-semibold text-slate-800">{presetSessionName(session)}</span>
              <span className="shrink-0 text-sm text-slate-500">
                {session.slots.length} exercises · {totalSets} sets
              </span>
            </Link>
          );
        })}
      </Card>
    </div>
  );
}
