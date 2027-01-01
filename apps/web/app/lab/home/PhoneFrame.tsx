import type { ReactNode } from "react";

/** A 390×844 phone-sized frame for the Home prototype (prototypes branch, /lab only). */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div
      data-testid="phone-frame"
      className="overflow-hidden rounded-[2.5rem] border-8 border-slate-900 bg-page shadow-2xl"
      style={{ width: 390, height: 844 }}
    >
      <div className="h-full w-full overflow-y-auto bg-page font-body text-text">{children}</div>
    </div>
  );
}
