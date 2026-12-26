# Programmes tab shows your real active programme

## What was built

- Programmes used to show an old, unrelated hardcoded sample plan ("8 Week Strength", Mon/Wed) — not what Strength actually runs. It now shows your **real active programme**: whatever Strength itself is running (Preset Programme 1 by default, or an accepted generated one), read the same way Strength and Home already do.
- Each card shows: the programme's name, how many sessions a week, and every session's day, focus, and each exercise with its sets × reps (or sets × seconds for timed exercises) — exactly what's actually prescribed, nothing invented.
- No weeks, and no progression numbers — a rotation programme like this doesn't have either of those (it rotates Monday → Wednesday → Friday → Monday… rather than running for a fixed number of weeks), so there's nothing there to show.
- A **"Build a new programme"** link at the bottom, same as Home's, so there's always a way out to start a new one.
- Kept in the app's current plain styling, same cards as everywhere else — you said you'd design this one later, so no visual design attempted here.

## Screenshots

1. ![Active programme, top of the list](01-active-programme-top.png) — Preset Programme 1 ("Full Body 3× + Pull-Up"), 3 sessions a week, Monday's exercises with sets × reps.
2. ![Friday's session and the "Build a new programme" link](02-friday-session-and-build-new-link.png) — scrolled to the bottom: Wednesday and Friday's sessions, then the link to start a new one.

## How to try it yourself

`pnpm --filter @buff-not-bored/web dev`, then open `http://localhost:3000/programmes` (or tap the Programmes tab at the bottom):
- With nothing accepted yet, you'll see Preset Programme 1, same as these screenshots.
- Accept a generated programme (via "Build a new programme" → finish setup → accept) and this tab updates to show that one instead — same screen, whatever your actual active programme is.

## Deviations from the brief

- None — this is a straight content fix (read the real data instead of a fake plan), not a redesign. No schema change.

## Not done (flagging, not forgotten)

- This tab still can't show *which* session is due next (no rotation state shown here, unlike Home's "Next: Monday · Squat and push") — wasn't asked for and would mean duplicating Home's logic; flagging in case you want it.
- No swap-a-slot or edit-in-place here (that's the review-before-accepting screen's job, for a programme you haven't accepted yet) — this tab is read-only, showing what's already active.
- Caught (coordinator review): Cable Woodchop was showing "2×10-10" (its 10 reps per side has no real range, just one number) — fixed to show "2×10", using the same range-formatting rule the rest of the app already follows. The review-before-accepting screen (`/programme/review`) has this exact same pre-existing issue — out of scope here since it's a different screen, flagging rather than fixing opportunistically.

## Questions for you

- Happy with this as a read-only "what's my programme" view, or did you want more here (e.g. which session's next, or a way to edit a slot directly from this tab)?
