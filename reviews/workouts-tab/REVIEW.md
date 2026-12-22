# Workouts tab — review

## What was built
- A 5th bottom nav tab, "Workouts", between Home and History.
- One plain list of every individual workout the app has: the Classic Circuit workout, plus each of Preset Programme 1's three sessions (Monday · Squat and push, Wednesday · Deadlift and shoulders, Friday · Glutes and legs). No grouping, filters or final styling — you said you'd arrange it later.
- Tapping a row opens that exact workout — the real Circuit screen, or the real Strength screen opened straight to that day — with no extra screen in between.
- Starting one of the three built-in sessions from here doesn't touch your active programme's rotation (if you're on a generated programme, "Monday"/"Wednesday"/"Friday" here are Preset Programme 1's own sessions, separate from whatever your active programme's own sessions are called). It's still saved to History exactly as any other Strength session is.

**Proposed, not designed** — there's no mockup for this screen yet, so it's a simple list, not styled to match anything.

## Screenshots
1. `01-bottom-nav-five-tabs.png` — Home, with all 5 tabs at 375px. Every label fits on one line.
2. `02-workouts-list.png` — the Workouts tab itself: Circuit + the three built-in sessions, with their exercise/set counts.
3. `03-wednesday-session-opened.png` — tapping "Wednesday · Deadlift and shoulders" opens straight into that session (not whatever's "due" on your active programme).
4. `04-circuit-opened.png` — tapping the Circuit row opens the existing Circuit screen, unchanged.

## How to try it
`pnpm --filter @buff-not-bored/web dev`, then tap the "Workouts" tab in the bottom nav (or go to `/workouts`).

## Deviations / decisions
- The list shows the app's own built-in workouts (Preset Programme 1's 3 sessions + Circuit), not whatever's in your active programme right now — that's already shown on Home and Strength. If you later build and accept a generated programme, its sessions won't appear here; only Preset Programme 1's named days will. Flagged by the coordinator from your post-it, and happy to revisit if you want it to mean something different.
- No schema change — this reuses the same Strength/Circuit screens and the same save path, just a new way in.

## Open questions
- None from the build. Icon (🏋️) and copy are placeholders — happy to swap once you've got a design.
