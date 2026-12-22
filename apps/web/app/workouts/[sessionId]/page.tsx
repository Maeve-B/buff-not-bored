import { notFound } from "next/navigation";
import { StrengthScreen } from "@/components/strength/StrengthScreen";
import { loadCurrentWeights } from "@/lib/actions/exercise-capability";
import { loadCheckInAdaptation, loadLastTimeOnStrengthExercises } from "@/lib/actions/strength-programme";
import { findBuiltInStrengthWorkout } from "@/lib/built-in-workouts";

// Your weights and today's check-in are read from the database on every visit, never baked in at build time.
export const dynamic = "force-dynamic";

/**
 * One of the app's own built-in workouts (the Workouts tab), started on
 * its own rather than through whatever your active programme happens to
 * be. Always the workout's own programme (Preset Programme 1, or one of
 * the standalone single-session workouts) explicitly, never the active
 * programme from `loadActiveProgramme` — so this can never shift your
 * active programme's rotation (it only reads back workouts logged against
 * the active programme's own id, which this isn't, unless that's what the
 * built-in workout actually is).
 */
export default async function BuiltInStrengthSessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const found = findBuiltInStrengthWorkout(sessionId);
  if (!found) notFound();

  const [currentWeights, lastTime, checkInAdaptation] = await Promise.all([
    loadCurrentWeights(),
    loadLastTimeOnStrengthExercises(found.programme),
    loadCheckInAdaptation(),
  ]);

  return (
    <StrengthScreen
      programme={found.programme}
      forceSessionId={sessionId}
      currentWeights={currentWeights}
      lastTime={lastTime}
      checkInAdaptation={checkInAdaptation}
    />
  );
}
