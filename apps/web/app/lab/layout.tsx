import { Figtree, Gabarito } from "next/font/google";
import type { ReactNode } from "react";

/**
 * /lab — design prototypes, off the shipped app (prototypes branch, see
 * LAB_NOTES.md). Loads the headline/body fonts for the dark theme tokens
 * (app/globals.css) as CSS variables, scoped to this subtree only — no
 * other route is affected. The canvas itself stays neutral; the phone
 * frame inside each prototype applies the actual dark theme.
 */
const gabarito = Gabarito({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-gabarito" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree" });

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${gabarito.variable} ${figtree.variable} min-h-dvh bg-slate-100`}>
      {children}
    </div>
  );
}
