import Link from "next/link";
import { LabBadge } from "@/components/ui/lab/LabBadge";
import { LabButton } from "@/components/ui/lab/LabButton";
import { LabCard } from "@/components/ui/lab/LabCard";
import type { FakeHomeData, HistoryNode } from "./data";

/**
 * Version C — a continuous line runs through recent sessions into today's
 * workout (prototypes branch, /lab only). Structurally a vertical
 * timeline: a single line connects every node, and today's node is the
 * card with the CTA, not a separate block bolted on afterwards. A gap
 * (returning after time away) is still one continuous line, just with a
 * plain "time passed" marker on it — never a broken streak or a count of
 * days missed (§8.2, no shaming).
 */
export function VersionC({ data }: { data: FakeHomeData }) {
  const cta = ctaFor(data);

  return (
    <div className="flex h-full flex-col gap-4 p-5">
      <p className="text-center font-headline text-sm font-bold uppercase tracking-widest text-secondary">Buff, Not Bored</p>
      <div className="relative flex flex-1 flex-col">
        <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-line/40" aria-hidden />
        <div className="flex flex-col gap-3">
          {data.history.map((node, i) => (
            <TimelineRow key={node.id} node={node} isLast={i === data.history.length - 1} cta={cta} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineRow({ node, isLast, cta }: { node: HistoryNode; isLast: boolean; cta: ReturnType<typeof ctaFor> }) {
  if (node.state === "gap") {
    return (
      <div className="ml-[3px] flex items-center gap-3 py-1 text-xs text-text-quiet">
        <div className="h-3 w-3 shrink-0 rounded-full border border-dashed border-line" />
        <span>Time away — no catching up needed</span>
      </div>
    );
  }

  if (node.state === "today" && isLast) {
    const card = (
      <LabCard raised className="flex-1 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-secondary">{node.label}</p>
          {cta.showProgrammeBadge && <LabBadge tone="accent">Your Programme</LabBadge>}
        </div>
        <p className="mt-1 font-headline text-lg font-extrabold">{cta.headline}</p>
        {cta.subtext && <p className="text-sm text-text-quiet">{cta.subtext}</p>}
        <LabButton size="lg" className="mt-4 w-full">
          {cta.buttonLabel}
        </LabButton>
      </LabCard>
    );
    return (
      <div className="flex items-start gap-3">
        <div className="mt-1 h-8 w-8 shrink-0 rounded-full border-2 border-line bg-page" />
        {cta.href ? (
          <Link href={cta.href} className="flex-1">
            {card}
          </Link>
        ) : (
          <div className="flex-1">{card}</div>
        )}
      </div>
    );
  }

  const dotClasses =
    node.state === "done"
      ? "border-line bg-line"
      : node.state === "today"
        ? "border-line bg-page"
        : "border-border bg-page";

  return (
    <div className="flex items-center gap-3 py-1">
      <div className={`h-3 w-3 shrink-0 rounded-full border ${dotClasses}`} />
      <span className={`text-sm ${node.state === "upcoming" ? "text-text-quiet" : "text-text"}`}>{node.label}</span>
    </div>
  );
}

function ctaFor(data: FakeHomeData): { headline: string; subtext?: string; buttonLabel: string; href?: string; showProgrammeBadge?: boolean } {
  switch (data.situation) {
    case "new":
      return { headline: "Your first session starts here", buttonLabel: "Get started", href: "/lab/home/workout" };
    case "setup_paused":
      return { headline: "Finish setting up", subtext: "Then your first session lands on this line", buttonLabel: "Carry on" };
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
        headline: "Rest day",
        subtext: "On plan — nothing logged needed",
        buttonLabel: "Light stretch (optional)",
        href: "/lab/home/workout",
        showProgrammeBadge: true,
      };
    case "workout_done":
      return { headline: "Next: Friday's session", buttonLabel: "Preview", href: "/lab/home/workout", showProgrammeBadge: true };
    case "returning_after_gap":
      return {
        headline: data.session.focus,
        subtext: "Picking back up, no pressure",
        buttonLabel: "Start",
        href: "/lab/home/workout",
        showProgrammeBadge: true,
      };
  }
}
