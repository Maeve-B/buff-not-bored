import { EXERCISES } from "@buff-not-bored/domain";
import { StartScreen } from "@/components/setup/StartScreen";

/**
 * The same starting screen Home shows a brand-new user (S-015), reachable
 * on its own for someone who already has a programme and wants to build
 * another one ("Build a new programme" on Home, S-020) — their current
 * programme stays active until a new one is accepted (D-019).
 */
export default function BuildNewProgrammePage() {
  const exercises = EXERCISES.map((exercise) => ({ id: exercise.id, name: exercise.name }));
  return <StartScreen exercises={exercises} backHref="/" />;
}
