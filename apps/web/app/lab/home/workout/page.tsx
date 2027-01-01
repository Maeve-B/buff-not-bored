"use client";

import Link from "next/link";
import { PhoneFrame } from "../PhoneFrame";

/**
 * Stub workout screen (prototypes branch, /lab only — see LAB_NOTES.md).
 * Where every version's main path leads; no exercises, sets or logging
 * here, just enough to show the tap goes somewhere.
 */
export default function LabWorkoutStub() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <PhoneFrame>
        <div className="flex h-full flex-col gap-6 p-5">
          <Link href="/lab/home" className="text-sm font-semibold text-secondary underline underline-offset-2">
            ← Back to Home
          </Link>
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="font-headline text-2xl font-extrabold">Full Body B</p>
            <p className="text-text-quiet">5 exercises · 18 sets</p>
            <p className="mt-6 max-w-xs text-sm text-text-quiet">
              (Stub — this is where the real workout screen would open. Not part of this exploration.)
            </p>
          </div>
        </div>
      </PhoneFrame>
    </div>
  );
}
