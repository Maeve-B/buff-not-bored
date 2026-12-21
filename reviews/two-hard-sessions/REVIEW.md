# S-019 · Two hard sessions in a row

Barebones, per your go-ahead (2026-12-21): a working skeleton, not a styled pass. Real per-set feedback has no capture UI or schema yet (that's its own design-first "set logging" item), so this is a device-local stand-in — one feedback tap per exercise per session, not per set — until that's properly designed (D-029).

## What was built
- On the Strength summary screen ("Workout Complete"), a new "How did it feel?" card lists every exercise you actually logged a set for, with five plain buttons: Easy, Good, Hard, Too hard, Failed.
- Pick one and it's logged — no change to anything.
- If the same exercise comes back "Too hard" or "Failed" two sessions running, it offers three choices instead: Hold, Reduce, Swap. Picking one just acknowledges your choice in text — per the spec, nothing changes a prescribed load automatically.
- Feedback for an exercise is remembered for the rest of that session, so coming back to this screen (e.g. after following a link to an exercise page) doesn't re-show the picker.

## Screenshots (390×844)
1. `01-feedback-picker.png` — the plain five-button picker, first time through.
2. `02-logged-first-session.png` — after picking "Too hard" once: just a logged note, nothing else happens yet.
3. `03-repeated-failure-prompt.png` — second session running "Too hard"/"Failed" on the same exercise: the Hold/Reduce/Swap prompt appears.
4. `04-choice-acknowledged.png` — after picking "Swap": a plain acknowledgement, no automatic change.

## How to try it yourself
1. Run a Strength session, log at least one set, finish it, and give an exercise "Too hard" or "Failed" on the summary screen.
2. Start another session (any day), log that same exercise again, finish, and give the same hard feedback again.
3. The Hold/Reduce/Swap prompt appears. Pick one to see the acknowledgement.

## Deviations and things to know
- Feedback is device-local (browser storage), not saved to your account or synced across devices — a stand-in until real set feedback has a schema.
- One feedback value per exercise per session, not per set.
- Hold/Reduce/Swap never changes a prescribed weight or exercise by itself — it's a note only, same guardrail as the rest of the app.
