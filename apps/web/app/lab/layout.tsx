import { Figtree, Gabarito } from "next/font/google";
import type { ReactNode } from "react";

/**
 * /lab — design prototypes, off the shipped app (prototypes branch, see
 * LAB_NOTES.md). Loads the headline/body fonts for the dark theme tokens
 * (app/globals.css) as CSS variables, scoped to this subtree only — no
 * other route is affected. The canvas itself stays neutral; the phone
 * frame inside each prototype applies the actual dark theme.
 *
 * Every /lab page still renders inside the real AppShell (root
 * layout.tsx applies it to every route, and it isn't touched here), so
 * this is a fixed full-screen overlay that sits on top of the real
 * header/bottom nav rather than removing them — keeps every
 * prototype-only change inside /lab.
 */
const gabarito = Gabarito({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-gabarito" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree" });

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${gabarito.variable} ${figtree.variable} fixed inset-0 z-50 overflow-y-auto bg-slate-100`}>
      {children}
    </div>
  );
}
