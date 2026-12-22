import Link from "next/link";
import { formatDurationRange } from "@/lib/format";
import { getTodayWorkout, WORKOUT_NAME } from "@/lib/workout-service";
import { listBuiltInStrengthWorkouts } from "@/lib/built-in-workouts";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

/**
 * Every individual workout the app has, in one plain list (Figma: red
 * post-it on node 18:11) — proposed, not designed (no mockup yet). These
 * are the app's own built-in workouts, not whatever's in your active
 * programme right now: Strength and Home already show that. Starting one
 * from here opens the exact same workout you'd get from Strength or
 * Circuit; it's a different way in, not a different workout. Led by what
 * each one focuses on, not a weekday — you can do any of these any day.
 */
export default function WorkoutsPage() {
  const circuit = getTodayWorkout();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Workouts" subtitle="Pick any workout to do on its own" />

      <Card className="divide-y divide-slate-100 p-0">
        <Link href="/circuit" className="flex items-center justify-between gap-3 px-4 py-3 active:bg-slate-50">
          <span className="font-semibold text-slate-800">{WORKOUT_NAME} (Circuit)</span>
          <span className="shrink-0 text-sm text-slate-500">
            {circuit.mainExercises.length} exercises · {formatDurationRange(circuit.targetSessionDuration)}
          </span>
        </Link>

        {listBuiltInStrengthWorkouts().map(({ session }) => {
          const totalSets = session.slots.reduce((sum, slot) => sum + slot.sets, 0);
          return (
            <Link
              key={session.id}
              href={`/workouts/${session.id}`}
              className="flex items-center justify-between gap-3 px-4 py-3 active:bg-slate-50"
            >
              <span className="font-semibold text-slate-800">{session.focus}</span>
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
