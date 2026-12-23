"use client";

import { assessReadiness, type Readiness, type StrengthExercise } from "@buff-not-bored/domain";
import { formatReadiness } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { getLatestLoggedStrengthPerformances } from "@/lib/strength-service";
import { useStrengthStore } from "@/lib/strength-store";
import { computeProgressionForLog, getLatestLoggedPerformances } from "@/lib/workout-service";
import { useWeightUnit } from "@/lib/weight-unit";
import { ProgressionBadge } from "./ProgressionBadge";
import { Card } from "./ui/Card";
import { EmptyState } from "./ui/EmptyState";

/** Classic Strength's readiness, rendered the same way the completion screen shows it (StrengthComplete.tsx). */
function StrengthReadinessRow({ strengthExercise, readiness }: { strengthExercise: StrengthExercise; readiness: Readiness }) {
  const unit = useWeightUnit();
  const { headline } = formatReadiness(strengthExercise, readiness, unit);
  return (
    <Card className="flex items-center justify-between p-4">
      <span className="text-sm font-bold text-slate-900">{strengthExercise.exercise.name}</span>
      <span className={`text-sm font-semibold ${readiness.kind === "ready" ? "text-emerald-600" : "text-slate-500"}`}>{headline}</span>
    </Card>
  );
}

export function ProgressList() {
  const history = useAppStore((s) => s.history);
  const strengthHistory = useStrengthStore((s) => s.history);
  const performances = getLatestLoggedPerformances(history);
  const strengthPerformances = getLatestLoggedStrengthPerformances(strengthHistory)
    .map((strengthExercise) => ({ strengthExercise, readiness: assessReadiness(strengthExercise) }))
    .filter((entry): entry is { strengthExercise: StrengthExercise; readiness: Readiness } => entry.readiness !== undefined);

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
          <Card key={planned.exercise.id} className="flex items-center justify-between p-4">
            <span className="text-sm font-bold text-slate-900">{planned.exercise.name}</span>
            <ProgressionBadge recommendation={recommendation} prescribedWeight={planned.prescribedWeight} />
          </Card>
        );
      })}
      {strengthPerformances.map(({ strengthExercise, readiness }) => (
        <StrengthReadinessRow key={strengthExercise.exercise.id} strengthExercise={strengthExercise} readiness={readiness} />
      ))}
    </div>
  );
}
