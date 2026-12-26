import type { PresetProgramme, PresetSlot } from "@buff-not-bored/domain";
import Link from "next/link";
import { formatRange } from "@/lib/format";
import { Badge } from "./ui/Badge";
import { Card } from "./ui/Card";

/** "Back Squat — 3×6–10" / "Plank — 3×20–30s" / "Cable Woodchop — 2×10" (a single number, not "10–10"). */
function slotLabel(slot: PresetSlot, exerciseNames: Record<string, string>): string {
  const name = exerciseNames[slot.exerciseId] ?? slot.exerciseId;
  const range = slot.reps ? formatRange(slot.reps) : slot.seconds ? `${formatRange(slot.seconds)}s` : "";
  return `${name} — ${slot.sets}×${range}`;
}

/**
 * Your actual active programme (S-012's `PresetProgramme`, preset or
 * generated) — whatever Strength itself runs, not an invented week plan.
 * No weeks or progression shown: a rotation programme has neither (see
 * BACKLOG.md's "Discovered" note on this tab).
 */
export function ProgrammesScreen({ programme, exerciseNames }: { programme: PresetProgramme; exerciseNames: Record<string, string> }) {
  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{programme.name}</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {programme.sessions.length} session{programme.sessions.length === 1 ? "" : "s"} a week
            </p>
          </div>
          <Badge tone="accent">Active</Badge>
        </div>
      </Card>

      {programme.sessions.map((session) => (
        <Card key={session.id} className="p-4">
          <h3 className="text-sm font-bold text-slate-900">
            {session.dayLabel} · {session.focus}
          </h3>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
            {session.slots.map((slot, index) => (
              <li key={`${session.id}-${index}`}>{slotLabel(slot, exerciseNames)}</li>
            ))}
          </ul>
        </Card>
      ))}

      <p className="text-center text-sm text-slate-500">
        <Link href="/programme/new" className="font-semibold underline underline-offset-2">
          Build a new programme
        </Link>
      </p>
    </div>
  );
}
