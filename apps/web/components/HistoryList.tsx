"use client";

import type { LoggedWorkoutSummary } from "@buff-not-bored/db";
import { WORKOUT_TYPE_LABELS } from "@buff-not-bored/domain";
import { compareDateIsoDescending, formatDate, formatDurationMinutes } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toHistoryEntry as toCircuitHistoryEntry } from "@/lib/workout-service";
import { useStrengthStore } from "@/lib/strength-store";
import { toHistoryEntry as toStrengthHistoryEntry } from "@/lib/strength-service";
import type { HistoryEntry } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { Card } from "./ui/Card";
import { EmptyState } from "./ui/EmptyState";

function toPersistedHistoryEntry(summary: LoggedWorkoutSummary): HistoryEntry {
  return { id: summary.id, dateIso: summary.dateIso, workoutName: summary.name, workoutType: summary.workoutType };
}

/**
 * Every completed session, oldest-tab-first merged with what the database
 * has (S-007, §5.8): this tab's own just-finished workouts (richer —
 * duration and sets completed, from each workout type's own store) plus
 * everything else read back from the database, so history survives a
 * reload or a different device. `persisted` wins on nothing — a session
 * already in this tab's own store is shown with its richer local detail,
 * never duplicated.
 */
export function HistoryList({ persisted }: { persisted: LoggedWorkoutSummary[] }) {
  const circuitHistory = useAppStore((s) => s.history);
  const strengthHistory = useStrengthStore((s) => s.history);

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
          {entry.durationMs !== undefined && entry.completedLabel !== undefined && (
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-700">{formatDurationMinutes(entry.durationMs)}</p>
              <p className="text-xs text-slate-500">{entry.completedLabel}</p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
