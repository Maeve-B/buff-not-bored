import Link from "next/link";
import { LabBadge } from "@/components/ui/lab/LabBadge";
import { LabButton } from "@/components/ui/lab/LabButton";
import { LabCard } from "@/components/ui/lab/LabCard";
import type { FakeHomeData } from "./data";

/**
 * Version A — one workout, one button (prototypes branch, /lab only).
 * Deliberately flat: a single card, a single headline, a single CTA whose
 * label and destination change with the situation, nothing else competing
 * for attention. No check-in prompt, no picker, no secondary links — by
 * design, this version trusts the one button to be the whole decision.
 */
export function VersionA({ data }: { data: FakeHomeData }) {
  const cta = ctaFor(data);

  return (
    <div className="flex h-full flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <p className="font-headline text-sm font-bold uppercase tracking-widest text-secondary">Buff, Not Bored</p>
      </div>

      <LabCard raised className="p-7 text-center">
        {cta.showProgrammeBadge && <LabBadge tone="accent">Your Programme</LabBadge>}
        <p className="mt-3 font-headline text-xl font-extrabold">{cta.headline}</p>
        {cta.subtext && <p className="mt-2 text-sm text-text-quiet">{cta.subtext}</p>}
        {cta.href ? (
          <Link href={cta.href}>
            <LabButton size="lg" className="mt-6 w-full">
              {cta.buttonLabel}
            </LabButton>
          </Link>
        ) : (
          <LabButton size="lg" className="mt-6 w-full">
            {cta.buttonLabel}
          </LabButton>
        )}
      </LabCard>
    </div>
  );
}

function ctaFor(data: FakeHomeData): { headline: string; subtext?: string; buttonLabel: string; href?: string; showProgrammeBadge?: boolean } {
  switch (data.situation) {
    case "new":
      return { headline: "Let's build your first programme", buttonLabel: "Get started" };
    case "setup_paused":
      return {
        headline: "Finish setting up your training",
        subtext: `You stopped at question ${data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.number : "·"} of ${
          data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.of : "·"
        }`,
        buttonLabel: "Carry on",
      };
    case "checkin_due":
    case "workout_ready":
      return {
        headline: data.session.focus,
        subtext: `${data.session.exerciseCount} exercises · ${data.session.setCount} sets`,
        buttonLabel: "Start",
        href: "/lab/home/workout",
        showProgrammeBadge: true,
      };
    case "rest_day":
      return {
        headline: "Today's a rest day",
        subtext: "Nothing scheduled",
        buttonLabel: "Light stretch (optional)",
        href: "/lab/home/workout",
        showProgrammeBadge: true,
      };
    case "workout_done":
      return {
        headline: "Nice work today",
        subtext: "Next up: Friday's session",
        buttonLabel: "Preview next session",
        href: "/lab/home/workout",
        showProgrammeBadge: true,
      };
    case "returning_after_gap":
      return { headline: "Whenever you're ready", subtext: data.session.focus, buttonLabel: "Start", href: "/lab/home/workout", showProgrammeBadge: true };
  }
}
