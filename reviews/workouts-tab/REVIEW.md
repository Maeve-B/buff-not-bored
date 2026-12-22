# Workouts tab — review

## What was built
- A 5th bottom nav tab, "Workouts", between Home and History, with a little breathing room now at both edges so "Programmes" doesn't run to the screen edge at 375px.
- The tab is now **category tiles**, not a flat list (Maeve: "create these as tiles which are categories"). Four categories — **Lower Body, Upper Body, Core, Full Body** — each a plain card with a workout count; tapping one opens that category's workouts. Lower Body and Upper Body are empty for now (placeholder categories with nothing sorted into them yet — nothing in the library is a lower-body-only or upper-body-only built-in workout today).
- Each workout's own card (tapped into from a category) shows what Maeve asked for: an approximate duration, how many exercises, the equipment needed, and an intensity rating as 1–3 stars (beginner to advanced) — the highest skill level among that workout's exercises, pulled straight from the exercise library rather than invented.
- Preset Programme 1's three sessions, the new standalone **Full Body** workout, and **Circuit** all sit under Full Body (they're all full-body sessions); **Core Blast** sits under Core:
  - **Full Body**: the real programme generator (packages/domain), given a plain intermediate/general-fitness profile with no equipment restrictions — the exact same engine Strength's generated programmes use.
  - **Core Blast**: one isolation exercise for each core movement pattern the library has — Hanging Knee Raise, Pallof Press, Side Plank, Cable Woodchop — at the same 8–12 rep / 3-set isolation rule used throughout, with the Side Plank timed (20–30s).
- Every workout still leads with what it focuses on ("Squat and push", "Deadlift and shoulders", "Full Body", "Core Blast"), not a weekday — you can do any of these on any day.
- Tapping into a workout opens it **as a standalone**: no programme name, no day, no day-switcher — titled by its focus alone, on the overview, the active workout, and in History. (Preset Programme 1's own three sessions still show their weekday everywhere else — Strength, History for a session actually run as part of the rotation — this only applies when started from here.)
- Starting a built-in session from here can never shift your active programme's rotation, whatever programme you're actually on. Verified in the browser with a generated 4-day programme active: opened "Deadlift and shoulders" from Workouts, logged a set, finished it — Strength's "next due" session stayed exactly the same before and after.
- Fixed three bugs `/code-review` caught in how Strength and the Workouts tab share one in-memory workout: tapping a different workout while one was already mid-way-through elsewhere could silently reopen the stale one; swapping between two different finished-but-undismissed workouts could briefly show or save against the wrong one; and finishing a standalone workout and tapping "Done" could silently advance to the *next* session in whatever programme it belonged to, as if it were part of a rotation. All three fixed and covered by tests.

**Proposed, not designed** — no mockup yet beyond Maeve's own sketch of the workout card's fields, so the tiles and cards are a plain placeholder style (said once, here, not on the screen itself).

## Screenshots (375px)
1. `01-bottom-nav-five-tabs.png` — all 5 tabs, labels fit with room to spare.
2. `09-category-tiles.png` — the Workouts tab: Lower Body, Upper Body, Core, Full Body tiles with their counts.
3. `10-full-body-category.png` — Full Body category opened: each workout's card showing duration, exercises, equipment, intensity stars.
4. `11-core-category.png` — Core category opened: Core Blast's card.
5. `12-lower-body-empty.png` — Lower Body opened empty (nothing sorted into it yet).
6. `03-standalone-session-opened.png` — "Deadlift and shoulders" opened from a tile: no day, no picker.
7. `04-standalone-active-workout.png` — the same, mid-workout: heading is still just the focus.
8. `05-history-no-day.png` — logged afterwards, History shows "Deadlift and shoulders", no "Wednesday".
9. `06-full-body-opened.png` — the new Full Body workout.
10. `07-core-blast-opened.png` — the new Core Blast workout.
11. `08-circuit-opened.png` — tapping Circuit opens the existing Circuit screen, unchanged.

## How to try it
`pnpm --filter @buff-not-bored/web dev`, then tap "Workouts" in the bottom nav (or go to `/workouts`).

## Decisions worth flagging
- Full Body and Core Blast are each their own single-session "programme" internally (`packages/domain/src/data/built-in-workouts.ts`) so they can reuse every existing screen and rule unchanged — they're not part of any rotation and never will be unless you ask for that.
- Core Blast's four exercises are a judgement call (one per pattern the library actually has) — happy to swap any of them if you'd rather see different ones.
- Categories are a plain config (`apps/web/lib/workout-categories.ts`: a name plus a list of workout ids) — easy to rename, add workouts to, or add whole new categories to.
- Duration is a simple placeholder estimate (3 minutes per working set) since no session in the app currently has its own duration figure — flagging this as a guess, not a measured number, until there's a real one to show.
- Intensity stars come from the hardest exercise's skill level in the library (beginner/intermediate/advanced → 1/2/3 stars) — a reasonable read of "intensity rate" from data the app already has, not a new rating system.
- All tests and typecheck pass across domain, db and web.

## Open questions
- Should Lower Body and Upper Body stay empty for now, or would you like a couple of workouts split out of the existing sessions (e.g. a legs-only or push-only cut) to seed them?
- The card's exact look (colours, icons, the illustrations you mentioned) is still a placeholder — happy to restyle once you've got a design for it.
- If you want more built-in workouts beyond these two, say the word — each one's a small, same-shaped addition now that the pattern exists.
