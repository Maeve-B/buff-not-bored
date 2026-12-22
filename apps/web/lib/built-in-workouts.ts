/**
 * Every individual workout the app has (S-023, the Workouts tab): Preset
 * Programme 1's own three sessions, plus the standalone single-session
 * workouts (Full Body, Core Blast) from `@buff-not-bored/domain`. One flat
 * list, each paired with the programme it belongs to, since starting one
 * needs both (packages/domain decides the exercises and rules; this is
 * just finding which one was picked).
 */

import { STANDALONE_WORKOUTS, type PresetProgramme, type PresetSession } from "@buff-not-bored/domain";
import { STRENGTH_PROGRAMME } from "./strength-service";

export interface BuiltInStrengthWorkout {
  programme: PresetProgramme;
  session: PresetSession;
}

export function listBuiltInStrengthWorkouts(): BuiltInStrengthWorkout[] {
  return [
    ...STRENGTH_PROGRAMME.sessions.map((session) => ({ programme: STRENGTH_PROGRAMME, session })),
    ...STANDALONE_WORKOUTS.flatMap((programme) => programme.sessions.map((session) => ({ programme, session }))),
  ];
}

export function findBuiltInStrengthWorkout(sessionId: string): BuiltInStrengthWorkout | undefined {
  return listBuiltInStrengthWorkouts().find((item) => item.session.id === sessionId);
}
