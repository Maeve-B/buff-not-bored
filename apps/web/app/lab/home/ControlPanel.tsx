"use client";

import { SITUATIONS, SITUATION_LABELS, type Situation } from "./data";

export type Version = "A" | "B" | "C";

const VERSIONS: { id: Version; label: string }[] = [
  { id: "A", label: "A · One workout, one button" },
  { id: "B", label: "B · Check-in leads into the session" },
  { id: "C", label: "C · Progress line into today" },
];

/** Outside the phone frame: switches which version and which situation it shows. */
export function ControlPanel({
  version,
  situation,
  onVersionChange,
  onSituationChange,
}: {
  version: Version;
  situation: Situation;
  onVersionChange: (v: Version) => void;
  onSituationChange: (s: Situation) => void;
}) {
  return (
    <div
      data-testid="control-panel"
      className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm"
    >
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Version</p>
        <div className="flex flex-col gap-1.5">
          {VERSIONS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onVersionChange(v.id)}
              aria-pressed={version === v.id}
              className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold ${
                version === v.id ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Situation</p>
        <div className="grid grid-cols-2 gap-1.5">
          {SITUATIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSituationChange(s)}
              aria-pressed={situation === s}
              className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold ${
                situation === s ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {SITUATION_LABELS[s]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
