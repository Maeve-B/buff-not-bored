"use client";

import type { LoggedWorkoutSummary } from "@buff-not-bored/db";
import { WORKOUT_TYPE_LABELS } from "@buff-not-bored/domain";
import { compareDateIsoDescending, formatDate, formatDurationMinutes, formatWeight } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toHistoryEntry as toCircuitHistoryEntry } from "@/lib/workout-service";
import { useStrengthStore } from "@/lib/strength-store";
import { toHistoryEntry as toStrengthHistoryEntry } from "@/lib/strength-service";
import type { HistoryEntry } from "@/lib/types";
import { useWeightUnit } from "@/lib/weight-unit";
import { Badge } from "./ui/Badge";
import { Card } from "./ui/Card";
import { EmptyState } from "./ui/EmptyState";

function toPersistedHistoryEntry(summary: LoggedWorkoutSummary): HistoryEntry {
  const unit = summary.workoutType === "circuit" ? "exercises" : "sets";
  return {
    id: summary.id,
    dateIso: summary.dateIso,
    workoutName: summary.name,
    workoutType: summary.workoutType,
    durationMs: summary.durationMs,
    completedLabel: `${summary.setsCompleted}/${summary.totalSets} ${unit}`,
    topWeightKg: summary.topWeightKg,
  };
}

/**
 * Every completed session, oldest-tab-first merged with what the database
 * has (S-007, §5.8): this tab's own just-finished workouts plus everything
 * else read back from the database, so history (including duration, sets
 * done and the heaviest weight logged) survives a reload or a different
 * device. `persisted` wins on nothing — a session already in this tab's
 * own store is shown from its own local detail, never duplicated.
 */
export function HistoryList({ persisted }: { persisted: LoggedWorkoutSummary[] }) {
  const circuitHistory = useAppStore((s) => s.history);
  const strengthHistory = useStrengthStore((s) => s.history);
  const unit = useWeightUnit();

  const local = [...circuitHistory.map(toCircuitHistoryEntry), ...strengthHistory.map(toStrengthHistoryEntry)];
  const localIds = new Set(local.map((entry) => entry.id));
  const fromDb = persisted.filter((summary) => !localIds.has(summary.id)).map(toPersistedHistoryEntry);

  const entries = [...local, ...fromDb].sort((a, b) => compareDateIsoDescending(a.dateIso, b.dateIso));

  if (entries.length === 0) {
    return <EmptyState title="No workouts yet" description="Complete a workout to see it here." />;
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <Card key={entry.id} data-testid="history-entry" className="flex items-center justify-between p-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-900">{entry.workoutName}</p>
              <Badge>{WORKOUT_TYPE_LABELS[entry.workoutType]}</Badge>
            </div>
            <p className="text-xs text-slate-500">{formatDate(entry.dateIso)}</p>
          </div>
          <div className="text-right">
            {entry.durationMs !== undefined && <p className="text-sm font-semibold text-slate-700">{formatDurationMinutes(entry.durationMs)}</p>}
            {entry.completedLabel !== undefined && <p className="text-xs text-slate-500">{entry.completedLabel}</p>}
            {entry.topWeightKg !== undefined && <p className="text-xs text-slate-500">Top set {formatWeight(entry.topWeightKg, unit)}</p>}
          </div>
        </Card>
      ))}
    </div>
  );
}
