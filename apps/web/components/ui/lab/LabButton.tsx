import type { ButtonHTMLAttributes } from "react";

/**
 * Dark-theme counterpart of `Button` (prototypes branch, /lab only — see
 * LAB_NOTES.md). Same API, new look: nothing else changes, so swapping
 * this in for the real Button later is a drop-in.
 */
type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "md" | "lg";

interface LabButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-primary text-text-on-primary hover:brightness-110 active:brightness-95",
  secondary: "bg-secondary text-text-on-primary hover:brightness-110 active:brightness-95",
  outline: "border border-border bg-transparent text-text hover:bg-card-raised",
  ghost: "text-text hover:bg-card-raised",
};

const SIZE_CLASSES: Record<Size, string> = {
  md: "h-11 px-4 text-sm",
  lg: "h-14 px-6 text-base",
};

export function LabButton({ variant = "primary", size = "md", className = "", ...rest }: LabButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-headline font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    />
  );
}
