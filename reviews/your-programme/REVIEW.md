# S-012 · Your programme: one at a time

## What was built
- **You always have exactly one active programme.** It's Preset Programme 1 until you accept a generated one — nothing changes for you until that actually happens.
- **Strength now runs whichever programme is active**, not a fixed one baked into the app: its name at the top of the overview, its sessions in the picker, and the rotation (which session is due next) all follow the active programme.
- **Accepting a programme replaces the active one.** The one it replaces is kept (your logged history and progress still point at it) but there's no way to switch back to it — only regenerate or swap a slot going forward, as already decided (DECISIONS.md D-019).
- **No screen to accept a programme yet** — that's S-013 (the review screen), still to come. This slice is the plumbing underneath it: the storage, and Strength actually reading from it. I seeded a test row directly in the database to take screenshot 2 below; there's no in-app way to do this yet.

## Screenshots (390 × 844)

| | |
|---|---|
| ![](01-overview-preset-1-unchanged.png) | **01 · Strength overview, nothing accepted yet.** Looks exactly as before — still Preset Programme 1, still "Monday · Squat and push", 7 exercises · 19 sets. |
| ![](02-overview-generated-programme.png) | **02 · A generated 2-day programme accepted (seeded for this screenshot).** The programme's own name now shows at the top, and the picker has 2 buttons instead of 3. |
| ![](03-active-workout-generated-programme.png) | **03 · Mid-workout on the generated programme.** "Day 1 · Goblet Squat and Push-Ups" — the generated session's own exercises, sets, rests and cues, working exactly as Preset 1's do. |

## How to try it yourself
`pnpm --filter @buff-not-bored/web dev`, open `/strength` — you'll see Preset 1, same as always. There's no in-app way yet to accept a different programme (that's S-013); to see screenshot 2's state yourself, insert a row into the `programmes` table with `"isActive" = true`.

## Deviations and things to know
- **The session picker's button labels can collide.** Preset 1's sessions are "Monday"/"Wednesday"/"Friday", sliced to "Mon"/"Wed"/"Fri" — always distinct. A generated programme's sessions are "Day 1"/"Day 2"/…, which slice to "Day"/"Day"/… (screenshot 2) — not distinct. This picker is already proposed-not-designed (part of the design-first set-logging flow); flagging rather than redesigning the label logic myself.
- **The picker's grid now sizes itself to the session count** (2–4 columns) instead of a fixed 3, since a generated programme isn't always 3 sessions.
- Replacing the active programme is one-way by design (no "switch back" list) — confirmed against D-019, not a new call.

## Questions for you
- Any preference on how the picker should label sessions once they're not weekday names (e.g. "Day 1" vs. just "1")? Purely cosmetic, happy to leave as-is until S-013's design.
