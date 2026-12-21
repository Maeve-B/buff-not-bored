import { StrengthScreen } from "@/components/strength/StrengthScreen";
import { loadCurrentWeights } from "@/lib/actions/exercise-capability";
import {
  loadActiveProgramme,
  loadCheckInAdaptation,
  loadLastTimeOnStrengthExercises,
  loadNextStrengthSessionId,
} from "@/lib/actions/strength-programme";

// Your weights, your active programme (S-012) and the session due next are read from the database on every visit, never baked in at build time.
export const dynamic = "force-dynamic";

export default async function StrengthPage() {
  const [currentWeights, programme] = await Promise.all([loadCurrentWeights(), loadActiveProgramme()]);
  const [nextSessionId, lastTime, checkInAdaptation] = await Promise.all([
    loadNextStrengthSessionId(programme),
    loadLastTimeOnStrengthExercises(programme),
    loadCheckInAdaptation(),
  ]);
  return (
    <StrengthScreen
      programme={programme}
      currentWeights={currentWeights}
      nextSessionId={nextSessionId}
      lastTime={lastTime}
      checkInAdaptation={checkInAdaptation}
    />
  );
}
