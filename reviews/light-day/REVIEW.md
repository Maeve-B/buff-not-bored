# S-017 · Light day

## What was built
- **A light-day switch on the Strength overview**, above Start Workout. Tap to turn it on before you start. It's a working skeleton only — plain text, no icon — since set logging itself is still design-first.
- **It remembers your last choice** (per Maeve, 2026-12-21): once you turn it on, the next session starts with it on too, until you turn it off again. Stored on this device only (not synced across devices).
- **Each exercise becomes its light alternative**, where the library has one that's prescribed the same way (reps or a timed hold) as the slot it's filling. Back Squat becomes Goblet Squat, DB Bench Press becomes Push-Ups, Seated Cable Row becomes Chest-Supported DB Row — same sets and rep range, just a gentler lift.
- **Where there's no fitting alternative, the exercise stays the same with one fewer set** (never below one). Assisted Pull-Up, Assisted Dead Hang, Lateral Raises and Captain's Chair Knee Raise all have no light alternative in the library, so they just lose a set.
- **A light day never tells you you're ready to go up, or ready to drop assistance** — neither at the end of the workout, nor as a "last time" reminder on the overview or mid-workout. And a light day's own performance is never remembered as "last time" for a future session to compare against.
- **It never changes a weight for you** (§3.3) — the switch only changes which exercise and how many sets; any weight you've set for an exercise carries over as usual (or stays blank for first use, same as any other day).

## Screenshots (390 × 844, in flow order)

| | |
|---|---|
| ![](01-overview-light-day-off.png) | **01 · Monday, light day off** (the default). Seven exercises, 19 sets. |
| ![](02-completion-with-notifications.png) | **02 · A normal (non-light) workout finished.** Logged Assisted Pull-Up and Back Squat at the top of their ranges — "Progress this session" shows both are ready. This establishes "last time" for the next screenshot. |
| ![](03-overview-last-time-nudges.png) | **03 · Back on the overview, Monday picked again.** Without light day, both exercises show their "last time" reminder. |
| ![](04-overview-light-day-on.png) | **04 · Light day switched on.** The reminders are gone. Back Squat → Goblet Squat, DB Bench Press → Push-Ups, Seated Cable Row → Chest-Supported DB Row (all same sets, matching alternatives). Assisted Pull-Up, Assisted Dead Hang, Lateral Raises and Captain's Chair Knee Raise keep their own exercise with one fewer set — 19 sets drops to 15. |
| ![](05-workout-light-day.png) | **05 · Mid-workout, light day on.** Assisted Pull-Up shows 2 sets instead of 3, and carries no "last time" reminder (contrast with 03). |
| ![](06-completion-light-day.png) | **06 · Finished the light day.** No "Progress this session" section at all — just the summary and Done. |
| ![](07-remembered-next-time.png) | **07 · A fresh page load, after switching it on earlier.** Light day is still on, with no reload flicker or error. |

## How to try it yourself
`pnpm --filter @buff-not-bored/web dev`, open `/strength`, pick a day, tap "Light day off" to turn it on, then Start Workout.

## Placeholder UI (design-first)
The switch itself is proposed, not designed: a plain bordered button that relabels and recolours when on. Set logging around it is unchanged from its own existing skeleton.

## Deviations and things to know
- **A ranked list, not just the first alternative.** A few exercises (Back Squat, Deadlift, DB Bench Press, Overhead Press) list more than one light alternative, and the first one listed isn't always a fitting shape — Back Squat's first listed alternative is a timed bodyweight exercise, which can't fill its reps-counted slot. Lightening now checks the whole list in order and uses the first one that fits, rather than giving up after the first entry. Logged in `DECISIONS.md` D-027 and the backlog's Discovered list.
- Both suppression points (the "last time" reminder and the end-of-workout notifications) read `isLightDay` independently, since they're computed in different places — covered by their own tests.
- The remembered choice is only applied right after the page loads, not during the server's first render — the server never knows your device's saved choice, so showing it a moment later (rather than guessing on the server) avoids the page briefly disagreeing with itself. In practice it's not noticeable.
