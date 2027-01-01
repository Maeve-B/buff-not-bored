import type { HTMLAttributes } from "react";

/**
 * Dark-theme counterpart of `Card` (prototypes branch, /lab only — see
 * LAB_NOTES.md). `raised` uses the lighter card-raised surface for a card
 * that should read as sitting above the page, e.g. the main CTA card.
 */
export function LabCard({
  raised = false,
  className = "",
  ...rest
}: HTMLAttributes<HTMLDivElement> & { raised?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-border ${raised ? "bg-card-raised" : "bg-card"} ${className}`}
      {...rest}
    />
  );
}
