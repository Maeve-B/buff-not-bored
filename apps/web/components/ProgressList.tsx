"use client";

import { formatReadiness } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { getLatestStrengthReadiness } from "@/lib/strength-service";
import { useStrengthStore } from "@/lib/strength-store";
import { computeProgressionForLog, getLatestLoggedPerformances } from "@/lib/workout-service";
import { useWeightUnit } from "@/lib/weight-unit";
import { ProgressionBadge } from "./ProgressionBadge";
import { Card } from "./ui/Card";
import { EmptyState } from "./ui/EmptyState";

/** Classic Strength's "ready to go up" (D-014), rendered the same way the overview's nudge does (LastTimeNudge.tsx). */
function StrengthReadinessRow({ strengthExercise, readiness }: ReturnType<typeof getLatestStrengthReadiness>[number]) {
  const unit = useWeightUnit();
  const { headline } = formatReadiness(strengthExercise, readiness, unit);
  return (
    <Card className="flex items-center justify-between p-4">
      <span className="text-sm font-bold text-slate-900">{strengthExercise.exercise.name}</span>
      <span className="text-sm font-semibold text-emerald-600">{headline}</span>
    </Card>
  );
}

export function ProgressList() {
  const history = useAppStore((s) => s.history);
  const strengthHistory = useStrengthStore((s) => s.history);
  const currentWeights = useStrengthStore((s) => s.currentWeights);
  const performances = getLatestLoggedPerformances(history);
  const strengthPerformances = getLatestStrengthReadiness(strengthHistory, currentWeights);

  if (performances.length === 0 && strengthPerformances.length === 0) {
    return (
      <EmptyState
        title="No progress yet"
        description="Complete a workout and log your sets to see progression recommendations here."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {performances.map(({ planned, log }) => {
        const recommendation = computeProgressionForLog(planned, log);
        return (
          <Card key={`circuit-${planned.exercise.id}`} className="flex items-center justify-between p-4">
            <span className="text-sm font-bold text-slate-900">{planned.exercise.name}</span>
            <ProgressionBadge recommendation={recommendation} prescribedWeight={planned.prescribedWeight} />
          </Card>
        );
      })}
      {strengthPerformances.map(({ strengthExercise, readiness }) => (
        <StrengthReadinessRow key={`strength-${strengthExercise.exercise.id}`} strengthExercise={strengthExercise} readiness={readiness} />
      ))}
    </div>
  );
}
