/**
 * Pregnant or post-natal (2026-12-23, coordinator relaying Maeve): recorded
 * on the profile, never acted on here — nothing in the engine's rules or
 * book material covers this safely, so we point to a doctor or a qualified
 * pre/post-natal trainer instead of generating. Changing the answer back
 * lifts this on its own, since it's checked fresh every time.
 *
 * A plain function, not a Server Action — a "use server" file's exports
 * must all be async functions, and this needs to be callable synchronously
 * from more than one action (programme-review.ts, needs-conversation.ts).
 */

import type { NeedsProfile } from "@buff-not-bored/domain";
import { PREGNANCY_ADVICE } from "@/lib/needs-labels";

export function pregnancyBlocks(profile: NeedsProfile): string | undefined {
  return profile.pregnancyStatus === "pregnant" || profile.pregnancyStatus === "post_natal" ? PREGNANCY_ADVICE : undefined;
}
