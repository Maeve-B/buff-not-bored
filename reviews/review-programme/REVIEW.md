# S-013 · Review your generated programme

## What was built
- **A review screen at `/programme/review`**: generates a programme from your saved training needs and shows every session, every exercise with its sets and reps, and the plain-language explanations behind the choices.
- **Accept**: makes it your active programme (the same storage from S-012) and takes you through to a confirmation, from which Strength runs it straight away.
- **Regenerate**: runs the generator again from your current profile. Since the generator is deterministic (S-011), this gives back the *same* programme unless your training needs changed in between — see "Questions for you" below.
- **The setup conversation's "Saved" screen now links here** instead of just going back to Home, so a new user's path is: answer questions → save → review the programme → accept it.
- It's a working skeleton only, as agreed for this design-first screen — plain cards and buttons, no icons or styling pass yet.

## Screenshots (390 × 844, in flow order)

| | |
|---|---|
| ![](01-review-screen.png) | **01 · The review screen**, generated from a 3-day hypertrophy profile. Every session, every exercise, sets and reps. |
| ![](02-accepted.png) | **02 · After tapping Accept.** Confirms it's now your programme, with a way straight through to Strength. |
| ![](03-strength-runs-it.png) | **03 · Strength, right after accepting.** Shows the same 3 days and the same Day 1 exercises from the review screen — this is the same wiring from S-012, now actually reachable. |

## How to try it yourself
Save your training needs (Home's setup conversation, or Settings → Your training needs), then go to `/programme/review` — or just finish the setup conversation, which now takes you there directly.

## Deviations and things to know
- Accepting re-generates the programme from your saved profile on the server and checks it against the rule checker again, rather than trusting whatever was last shown on screen. In the ordinary case this is invisible — you get exactly what you saw — but it means accepting can only ever produce a programme the engine itself stands behind.

## Questions for you
- **Regenerate currently can't give you anything different.** The generator always produces the same programme from the same profile (that's deliberate — S-011 needed it to be predictable and testable). So right now, tapping Regenerate just shows you the same thing again. If you want Regenerate to actually offer a different-looking programme, that needs a source of variation added to the generator itself (for example, varying which eligible exercise fills a slot) — worth deciding before this screen gets its real design, since it changes what the button should even say.
