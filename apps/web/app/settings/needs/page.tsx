import { EXERCISES, PROFILE_STEP_IDS, profileAnswersOnly, type StepId } from "@buff-not-bored/domain";
import { SetupConversation } from "@/components/setup/SetupConversation";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadNeedsProfile } from "@/lib/actions/needs-profile";

// Your saved answers are read on every visit.
export const dynamic = "force-dynamic";

const PROFILE_UNIVERSE: readonly StepId[] = [...PROFILE_STEP_IDS, "summary"];

/**
 * Your fitness profile (2026-12-22, Maeve: "building a program has
 * different questions to the fitness profile" — replaces "Your training
 * needs"): the same chat, but only its own questions — editing it never
 * asks a programme question, and never changes your current programme.
 */
export default async function NeedsPage() {
  const profile = await loadNeedsProfile();
  const exercises = EXERCISES.map((exercise) => ({ id: exercise.id, name: exercise.name }));

  if (!profile) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title="Your fitness profile" subtitle="What your programme will be built around" />
        <p className="text-sm text-slate-600">You haven't set this up yet — start from Home.</p>
      </div>
    );
  }

  // Only your fitness-profile fields — never goal, emphasis, days or session
  // length, so this screen can't ever revert a programme change made elsewhere
  // while it was open (2026-12-22, /code-review).
  const seeded = profileAnswersOnly(profile);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Your fitness profile" subtitle="What your programme will be built around" />
      <SetupConversation
        initialDraft={{ answers: seeded, stepId: PROFILE_UNIVERSE[0]!, answered: [], paused: false }}
        exercises={exercises}
        universe={PROFILE_UNIVERSE}
        persistDraft={false}
        startAtReview
        savedScreen={{
          message: "Saved to your fitness profile.",
          note: "Your current programme stays as it is — this doesn't rebuild it.",
          cta: { label: "Back to Settings", href: "/settings" },
        }}
      />
    </div>
  );
}
