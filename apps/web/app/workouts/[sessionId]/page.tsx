import { notFound } from "next/navigation";
import { findPresetSession } from "@buff-not-bored/domain";
import { StrengthScreen } from "@/components/strength/StrengthScreen";
import { loadCurrentWeights } from "@/lib/actions/exercise-capability";
import { loadCheckInAdaptation, loadLastTimeOnStrengthExercises } from "@/lib/actions/strength-programme";
import { STRENGTH_PROGRAMME } from "@/lib/strength-service";

// Your weights and today's check-in are read from the database on every visit, never baked in at build time.
export const dynamic = "force-dynamic";

/**
 * One of the app's own built-in sessions (the Workouts tab), started on its
 * own rather than through whatever your active programme happens to be.
 * Always `STRENGTH_PROGRAMME` (Preset Programme 1) explicitly, never the
 * active programme from `loadActiveProgramme` — so this can never shift
 * your active programme's rotation (it only reads back workouts logged
 * against the active programme's own id, which this isn't, unless Preset
 * Programme 1 happens to be the active one too).
 */
export default async function BuiltInStrengthSessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  if (!findPresetSession(STRENGTH_PROGRAMME, sessionId)) notFound();

  const [currentWeights, lastTime, checkInAdaptation] = await Promise.all([
    loadCurrentWeights(),
    loadLastTimeOnStrengthExercises(STRENGTH_PROGRAMME),
    loadCheckInAdaptation(),
  ]);

  return (
    <StrengthScreen
      programme={STRENGTH_PROGRAMME}
      forceSessionId={sessionId}
      currentWeights={currentWeights}
      lastTime={lastTime}
      checkInAdaptation={checkInAdaptation}
    />
  );
}
