/**
 * Remembers whether light day was last switched on (S-017, D-027: Maeve
 * wants it remembered between sessions, not always starting off). Stored
 * per-device in localStorage — best-effort, like lib/local-fallback.ts:
 * localStorage can be unavailable (SSR, private browsing) and must never
 * throw into the caller.
 */

const KEY = "buff-not-bored:light-day-remembered";

export function readRememberedLightDay(): boolean {
  try {
    return localStorage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

export function writeRememberedLightDay(isLightDay: boolean): void {
  try {
    localStorage.setItem(KEY, String(isLightDay));
  } catch {
    // Best-effort — never block or throw for the caller.
  }
}
