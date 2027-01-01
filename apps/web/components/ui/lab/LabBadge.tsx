import type { ReactNode } from "react";

/**
 * Dark-theme counterpart of `Badge` (prototypes branch, /lab only — see
 * LAB_NOTES.md). Only the tones Home actually uses: neutral and accent.
 */
type LabBadgeTone = "neutral" | "accent";

const TONE_CLASSES: Record<LabBadgeTone, string> = {
  neutral: "bg-card-raised text-text-quiet",
  accent: "bg-card-raised text-primary",
};

export function LabBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: LabBadgeTone }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  );
}
