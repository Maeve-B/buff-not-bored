"use server";

/** The app/server boundary for History (S-007) — reads completed workouts back from the database, so history survives a reload. */

import { listWorkoutSummaries } from "@buff-not-bored/db";
import type { LoggedWorkoutSummary } from "@buff-not-bored/db";

/** Your completed sessions, most recent first — an empty list (rather than a thrown error) if the database can't be reached, so the page still shows this tab's own just-finished sessions. */
export async function loadWorkoutHistory(): Promise<LoggedWorkoutSummary[]> {
  try {
    const summaries = await listWorkoutSummaries();
    return summaries.filter((summary) => summary.status === "completed");
  } catch {
    return [];
  }
}
