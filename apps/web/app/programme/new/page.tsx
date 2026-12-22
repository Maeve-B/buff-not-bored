import { EXERCISES, profileAnswersOnly, programmeUniverse, STEP_IDS } from "@buff-not-bored/domain";
import { SetupConversation } from "@/components/setup/SetupConversation";
import { StartScreen } from "@/components/setup/StartScreen";
import { loadSetupState, resumeConversation } from "@/lib/actions/needs-conversation";
import { loadNeedsProfile } from "@/lib/actions/needs-profile";

// A draft started here needs picking up on every visit, same as Home does.
export const dynamic = "force-dynamic";

/**
 * The same starting screen Home shows a brand-new user (S-015), reachable
 * on its own for someone who already has a programme and wants to build
 * another one ("Build a new programme" on Home, S-020) — their current
 * programme stays active until a new one is accepted (D-019).
 *
 * Picking a goal or typing free text here saves a conversation draft and
 * refreshes the page (D-020) expecting the question-by-question setup to
 * take over — same as Home does for a brand-new user. Unlike Home, this
 * route has no `!hasProfile` to gate on (you already have one), so it
 * checks for the draft itself instead; without that check this page kept
 * showing the Start screen forever after saving, leaving the "Starting…"
 * button with nothing to hand off to.
 *
 * "Not now" mid-conversation pauses the draft and sends you back to Home;
 * coming back here (there's no resume prompt for this route on Home, since
 * you already have a programme to use meanwhile) picks it straight back up
 * — same intent as the "carry on" Home offers a brand-new user, just without
 * a prompt to tap first, since getting to this page at all is the ask.
 *
 * Once you already have a fitness profile (2026-12-22, Maeve: "building a
 * program has different questions to the fitness profile"), this only ever
 * asks the programme questions (goal onward) — your profile answers are
 * reused silently, not re-asked.
 */
export default async function BuildNewProgrammePage() {
  const exercises = EXERCISES.map((exercise) => ({ id: exercise.id, name: exercise.name }));
  const [{ draft }, profile] = await Promise.all([loadSetupState(), loadNeedsProfile()]);
  const universe = profile ? programmeUniverse(profile) : STEP_IDS;
  if (draft) {
    if (draft.paused) await resumeConversation();
    return <SetupConversation initialDraft={{ ...draft, paused: false }} exercises={exercises} universe={universe} />;
  }
  if (profile) {
    // Only your fitness-profile answers are carried in — goal is a fresh choice
    // every time, never shown as already picked from your last programme.
    const seeded = profileAnswersOnly(profile);
    return <SetupConversation initialDraft={{ answers: seeded, stepId: "goal", answered: [], paused: false }} exercises={exercises} universe={universe} />;
  }
  return <StartScreen exercises={exercises} backHref="/" />;
}
