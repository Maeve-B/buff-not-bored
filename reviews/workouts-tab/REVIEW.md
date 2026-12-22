# Workouts tab — review

## What was built
- A 5th bottom nav tab, "Workouts", between Home and History, with a little breathing room now at both edges so "Programmes" doesn't run to the screen edge at 375px.
- One plain list, subtitled "Pick any workout to do on its own": Circuit, Preset Programme 1's three built-in sessions, plus two new standalone workouts — **Full Body** and **Core Blast** — built from the exercise library using the same engine rules as everything else (order, sets, reps, rest), not a hand-picked list:
  - **Full Body**: the real programme generator (packages/domain), given a plain intermediate/general-fitness profile with no equipment restrictions — the exact same engine Strength's generated programmes use. One squat, one push, one pull, core, and an arm accessory, each at the generator's own rep ranges and set counts.
  - **Core Blast**: one isolation exercise for each core movement pattern the library has (the book has no compound core pattern at all, same as everywhere else in the app) — Hanging Knee Raise, Pallof Press, Side Plank, Cable Woodchop — at the same 8–12 rep / 3-set isolation rule used throughout, with the Side Plank timed (20–30s) the same way every other held exercise in the app is.
- Every row leads with what the workout focuses on ("Squat and push", "Deadlift and shoulders", "Full Body", "Core Blast"), not a weekday — you can do any of these on any day.
- Tapping a row opens that workout **as a standalone**: no programme name, no day, no day-switcher — titled by its focus alone, on the overview, the active workout, and in History. (Preset Programme 1's own three sessions still show their weekday everywhere else — Strength, History for a session actually run as part of the rotation — this only applies when started from here.)
- Starting a built-in session from here can never shift your active programme's rotation, whatever programme you're actually on. Verified in the browser with a generated 4-day programme active: opened "Deadlift and shoulders" from Workouts, logged a set, finished it — Strength's "next due" session stayed exactly the same before and after (screenshots below).
- Fixed a bug `/code-review` caught: tapping a different workout here while one was already mid-way-through elsewhere could silently reopen the stale one. Now: never interrupts a workout actually in progress; safely swaps away from one that's merely finished and awaiting "Done".
- A second `/code-review` pass caught a follow-on to that fix: swapping away from a finished-but-not-dismissed workout into a *different* built-in one (a different Preset Programme 1 session, Full Body, or Core Blast) could briefly show or save against the wrong workout, due to a timing gap in how the switch was wired up. Fixed, and re-verified with the full test suite and typecheck.

**Proposed, not designed** — no mockup yet, so it's a simple list (said once, here, not on the screen itself).

## Screenshots (375px)
1. `01-bottom-nav-five-tabs.png` — all 5 tabs, labels fit with room to spare.
2. `02-workouts-list.png` — the full list: Circuit, the three Preset 1 sessions, Full Body, Core Blast.
3. `03-standalone-session-opened.png` — "Deadlift and shoulders" opened from the list: no day, no picker.
4. `04-standalone-active-workout.png` — the same, mid-workout: heading is still just the focus.
5. `05-history-no-day.png` — logged afterwards, History shows "Deadlift and shoulders", no "Wednesday".
6. `06-full-body-opened.png` — the new Full Body workout.
7. `07-core-blast-opened.png` — the new Core Blast workout.
8. `08-circuit-opened.png` — tapping Circuit opens the existing Circuit screen, unchanged.

## How to try it
`pnpm --filter @buff-not-bored/web dev`, then tap "Workouts" in the bottom nav (or go to `/workouts`).

## Decisions worth flagging
- Full Body and Core Blast are each their own single-session "programme" internally (`packages/domain/src/data/built-in-workouts.ts`) so they can reuse every existing screen and rule unchanged — they're not part of any rotation and never will be unless you ask for that.
- Core Blast's four exercises are a judgement call (one per pattern the library actually has) — happy to swap any of them if you'd rather see different ones.
- All tests and typecheck pass across domain, db and web (including new domain-level tests for Full Body and Core Blast's shape).

## Open questions
- None from the build. Icon (🏋️) and copy are placeholders — happy to restyle once you've got a look for it.
- If you want more built-in workouts beyond these two, say the word — each one's a small, same-shaped addition now that the pattern exists.
