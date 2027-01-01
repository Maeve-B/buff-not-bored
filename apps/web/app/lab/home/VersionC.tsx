import Link from "next/link";
import { LabBadge } from "@/components/ui/lab/LabBadge";
import { LabButton } from "@/components/ui/lab/LabButton";
import { LabCard } from "@/components/ui/lab/LabCard";
import type { FakeHomeData, HistoryNode } from "./data";

/**
 * Version C — a continuous line runs through recent sessions into today's
 * workout (prototypes branch, /lab only). Structurally a vertical
 * timeline: a two-column grid keeps every dot and the connecting line in
 * the same rail, so they line up regardless of how tall any one row is.
 * The line always ends at the CTA card — whichever node is next to act on
 * (today's session, or the next one if today's is already done). A gap
 * (returning after time away) is still one continuous line, just with a
 * plain "time passed" marker on it — never a broken streak or a count of
 * days missed (§8.2, no shaming).
 */
export function VersionC({ data }: { data: FakeHomeData }) {
  const cta = ctaFor(data);
  const lastIndex = data.history.length - 1;

  return (
    <div className="flex h-full flex-col gap-4 p-5">
      <p className="text-center font-headline text-sm font-bold uppercase tracking-widest text-secondary">Buff, Not Bored</p>
      <div className="grid grid-cols-[28px_1fr] gap-x-3 overflow-y-auto">
        {data.history.map((node, i) => (
          <Row key={node.id} node={node} isCta={i === lastIndex} cta={cta} />
        ))}
      </div>
    </div>
  );
}

function Row({ node, isCta, cta }: { node: HistoryNode; isCta: boolean; cta: ReturnType<typeof ctaFor> }) {
  if (isCta) {
    const card = (
      <LabCard raised className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-secondary">{node.label || "Today"}</p>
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
      <>
        <Rail variant="ring" />
        <div className="pb-3">{cta.href ? <Link href={cta.href}>{card}</Link> : card}</div>
      </>
    );
  }

  if (node.state === "gap") {
    return (
      <>
        <Rail variant="gap" />
        <div className="pb-3 text-xs text-text-quiet">Time away — no catching up needed</div>
      </>
    );
  }

  return (
    <>
      <Rail variant={node.completedToday ? "check" : node.state === "upcoming" ? "upcoming" : "done"} />
      <div className={`pb-3 text-sm ${node.state === "upcoming" ? "text-text-quiet" : "text-text"}`}>
        {node.label}
        {node.completedToday && <span className="ml-2 text-xs font-semibold text-line">· done</span>}
      </div>
    </>
  );
}

const DOT_CLASSES = {
  done: "h-3 w-3 border border-line bg-line",
  check: "h-3 w-3 border border-line bg-line",
  upcoming: "h-3 w-3 border border-border bg-page",
  ring: "h-7 w-7 border-2 border-line bg-page",
  gap: "h-3 w-3 border border-dashed border-line bg-transparent",
} as const;

/**
 * The rail column: the line runs through its full height, the dot/ring/
 * gap-marker sits centred on it horizontally and flush with the top of
 * the row — level with the first line of whatever label sits beside it
 * (both start at the row's top edge; neither is vertically centred
 * across the row, since rows are no longer stretched to a shared height).
 */
function Rail({ variant }: { variant: keyof typeof DOT_CLASSES }) {
  return (
    <div className="relative flex justify-center">
      <div className="absolute inset-y-0 w-0.5 bg-line/40" aria-hidden />
      <div className={`relative z-10 mt-0.5 shrink-0 rounded-full ${DOT_CLASSES[variant]}`}>
        {variant === "check" && (
          <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold leading-none text-page">✓</span>
        )}
      </div>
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
