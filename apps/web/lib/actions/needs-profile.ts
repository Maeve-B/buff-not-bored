"use server";

/** The app/server boundary for your training needs (spec §6.1, S-008). */

import { getNeedsProfile } from "@buff-not-bored/db";
import type { SavedNeedsProfile } from "@buff-not-bored/domain";

export async function loadNeedsProfile(): Promise<SavedNeedsProfile | undefined> {
  return getNeedsProfile();
}
