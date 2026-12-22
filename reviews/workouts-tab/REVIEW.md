# Workouts tab — review

## What was built
- A 5th bottom nav tab, "Workouts", between Home and History, with a little breathing room now at both edges so "Programmes" doesn't run to the screen edge at 375px.
- The tab is **category tiles**: Lower Body, Upper Body, Core, Full Body, each with a placeholder image area (Maeve's own illustrations go there later) and a workout count. Tapping one opens that category's workouts.
- Each workout's own card shows an approximate duration, how many exercises, the equipment needed, and intensity as a label (Beginner/Intermediate/Advanced) alongside a small 3-segment bar — the highest skill level among that workout's exercises, from the exercise library. Duration is estimated from each exercise's own sets, reps/seconds and the engine's own recommended rest time (§6.3: 2–3 min rest for a compound lift, 60–90s for isolation) — not a flat per-set guess.
- **Every category now has real workouts**, built from the exercise library with the same engine rules as everywhere else (8–12 reps / 3 sets for a standard exercise, 2 sets for a short beginner one, 20–30s if timed instead):

  **Lower Body**
  - *Bodyweight Legs* (Beginner, ~6 min, Bodyweight) — Bodyweight Squat Pulses, Glute Bridge
  - *Squat and Hinge* (Intermediate, ~24 min, Barbell/Squat rack/Weight machines) — Back Squat, Romanian Deadlift, Leg Press, Leg Curl
  - *Advanced Legs* (Advanced, ~24 min, Barbell/Bench/Dumbbells/Squat rack/Weight machines) — Front Squat, Bulgarian Split Squat, Hip Thrust, Leg Curl

  **Upper Body**
  - *Bodyweight Upper Body* (Beginner, ~6 min, Bodyweight/Pull-up bar) — Push-Ups, Dead Hang
  - *Push and Pull* (Intermediate, ~21 min, Bench/Dumbbells) — Overhead Press, Chest-Supported DB Row, Lateral Raises, Hammer Curl
  - *Advanced Pull* (Advanced, ~21 min, Barbell/Cable machine/Pull-up bar) — Pull-Up, Chin-Up, Face Pull, Barbell Curl

  **Core**
  - *Core Blast* (Intermediate, ~16 min, Bodyweight/Cable machine/Pull-up bar) — Hanging Knee Raise, Pallof Press, Side Plank, Cable Woodchop
  - *Bodyweight Core* (Beginner, ~7 min, Bodyweight) — Plank, Dead Bug, Bird Dog
  - *Core and Carry* (Intermediate, ~18 min, Dumbbells/Pull-up bar/Weight machines) — Russian Twists, Captain's Chair Knee Raise, Farmer Carry, Hanging Knee Raise

  **Full Body**
  - *Squat and Push* (Intermediate, ~34 min, Preset Programme 1, Monday)
  - *Deadlift and Shoulders* (Intermediate, ~35 min, Preset Programme 1, Wednesday)
  - *Glutes and Legs* (Beginner, ~43 min, Preset Programme 1, Friday) — checked this one specifically: of its 8 exercises only 2 (Hip Thrust Machine, Leg Press) are lower-body; the rest is pull-up work, Incline DB Press, a row, Lateral Raises and a Farmer's Carry, so it's genuinely a full-body session and stays here, not Lower Body.
  - *Full Body* (Intermediate, ~27 min, the programme generator, S-011) — Back Squat, Flat Bench Press, Bent-Over Row, Plank, Barbell Curl
  - *Circuit* (Intermediate) — the existing Circuit workout, unchanged

- Every workout still leads with what it focuses on, not a weekday — you can do any of these on any day. Tapping into one opens it **as a standalone**: no programme name, no day, no day-switcher — on the overview, the active workout, and in History.
- Starting a built-in session from here can never shift your active programme's rotation, whatever programme you're actually on. Verified in the browser with a generated 4-day programme active.
- Fixed four bugs `/code-review` caught in how Strength and the Workouts tab share one in-memory workout: tapping a different workout while one was already mid-way-through elsewhere could silently reopen the stale one; swapping between two different finished-but-undismissed workouts could briefly show or save against the wrong one; finishing a standalone workout and tapping "Done" could silently advance to the *next* session in whatever programme it belonged to, as if it were part of a rotation; and toggling "Light day" on a standalone workout was changing the device-wide remembered choice your *next real* session would read, rather than only affecting the standalone workout itself. All four fixed and covered by tests.

**Proposed, not designed** — no mockup yet beyond Maeve's own sketch of the card's fields, so the tiles and cards are a plain placeholder style (said once, here, not on the screen itself).

## Screenshots (375px)
1. `01-bottom-nav-five-tabs.png` — all 5 tabs, labels fit with room to spare.
2. `09-category-tiles.png` — the Workouts tab: all four tiles, each with a placeholder image area and a workout count.
3. `13-lower-body-category.png` — Lower Body's three workouts, across all three intensity levels.
4. `14-upper-body-category.png` — Upper Body's three workouts.
5. `15-core-category.png` — Core's three workouts.
6. `10-full-body-category.png` — Full Body's five workouts, including "Glutes and legs" (stayed here, see above).
7. `03-standalone-session-opened.png` — "Deadlift and shoulders" opened from a tile: no day, no picker.
8. `04-standalone-active-workout.png` — the same, mid-workout: heading is still just the focus.
9. `05-history-no-day.png` — logged afterwards, History shows "Deadlift and shoulders", no "Wednesday".
10. `06-full-body-opened.png` — the standalone Full Body workout.
11. `07-core-blast-opened.png` — Core Blast.
12. `08-circuit-opened.png` — tapping Circuit opens the existing Circuit screen, unchanged.

## How to try it
`pnpm --filter @buff-not-bored/web dev`, then tap "Workouts" in the bottom nav (or go to `/workouts`).

## Decisions worth flagging
- Full Body and Core Blast are each their own single-session "programme" internally (`packages/domain/src/data/built-in-workouts.ts`) so they can reuse every existing screen and rule unchanged — they're not part of any rotation and never will be unless you ask for that. The eight new Lower Body/Upper Body/Core workouts are built the same way, by a shared helper, so adding another is now a short, consistent addition.
- Which exercises make up each new workout are plain picks, not derived from any rule, chosen to spread across the three star levels and across bodyweight-only through full-gym equipment — happy to swap any of them.
- "Bodyweight Legs" and "Bodyweight Core" are genuinely bodyweight-only; "Bodyweight Upper Body" needs a pull-up bar too, since there's no bodyweight compound pulling exercise in the library — the least equipment a pull can need.
- There's no advanced-level core exercise in the library at all, so Core tops out at Intermediate for now (flagged, not a bug).
- Duration is now estimated from the engine's own numbers — sets, reps/seconds, and the recommended rest for a compound vs. an isolation exercise (rest only between sets, none after the last) — rather than a flat guess, but it still assumes a rough 3 seconds per rep (the one number the engine doesn't supply), so it's an estimate, not a measurement.
- All tests and typecheck pass across domain, db and web.

## Open questions
- The card's exact look (colours, icons, the illustrations you mentioned) is still a placeholder — happy to restyle once you've got a design for it.
- Say the word if you'd like different exercises in any of the eight new workouts, or more added.
