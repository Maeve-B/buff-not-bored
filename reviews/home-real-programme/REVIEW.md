# Home shows your real programme (S-020)

## What was built

- Home's "Your Programme" card used to read from an old, unused seeded plan ("8 Week Strength", Mon/Wed) that had nothing to do with what Strength actually runs. It now shows your real active programme (Preset 1, or an accepted generated one) and the actual session due next — the same data Strength itself uses.
- A brand-new user (no training needs saved yet) now lands on a starting screen — structure from your screenshot, our own styling — instead of being dropped straight into the full one-question-at-a-time setup.
- The starting screen offers four choices: **Get stronger**, **Build muscle**, **General fitness** (the three goals the generator actually builds programmes for) and **Circuits**.
- Picking **Circuits** skips setup entirely and goes straight to the Circuit workout — it's a fixed preset, not something the generator makes, so there's nothing to ask.
- Picking one of the three goals shows a **Days a week** choice (2–4), then **Build my programme** carries your goal and days into the existing setup and continues from the next question — it can't build a programme from just those two answers alone, so it says so on screen.
- The Programmes tab is untouched — still showing the old placeholder plan (see "Not done" below).

## Screenshots

1. ![Starting screen, nothing picked yet](01-start-screen-empty.png) — a brand-new user's first screen on Home.
2. ![A goal picked](02-start-screen-goal-picked.png) — "Get stronger" selected.
3. ![Days a week appears](03-start-screen-days-picked.png) — only 2, 3 and 4 are offered; no 5.
4. ![Circuits picked](04-start-screen-circuits.png) — the days picker disappears and the button becomes "Start Circuit".
5. ![Setup continues](05-setup-continues-after-start-screen.png) — "Question 2 of 13": goal was already answered on the starting screen, so this picks up on the next question.
6. ![Setup saved](06-setup-saved.png) — reaching the end of setup as normal.
7. ![Home with your real programme](07-home-real-programme.png) — Home now shows "Full Body 3× + Pull-Up" (Preset 1's real name) and "Next: Monday · Squat and push" — not the old fake plan.

## How to try it yourself

`pnpm --filter @buff-not-bored/web dev`, then open `http://localhost:3000`:
- With no training needs saved, you land on the starting screen. Try each goal, and Circuits.
- Tap a goal, pick days, tap "Build my programme" — you're carried into the existing setup, already a question ahead.
- Once set up (or on a fresh checkout with Preset 1 as the default), Home's top card always matches whatever Strength would run next.

## Deviations from the screenshot

- **No 5th day.** The generator only supports 2–4 days a week (full body only — no split logic until Phase 2), so a "5" option would silently fail. Left out rather than offered and broken.
- **No free-text box.** Nothing reads free text yet — the AI chat that would is a later, unbuilt slice. A box that's shown but silently ignored seemed worse than leaving it out; easy to add back once that slice exists.
- **Circuits added as a fourth choice** (not in your mood-copy wording, which didn't name an existing programme). Since the generator can't build a Circuit programme, it routes straight to the existing Circuit workout instead of "building" anything.
- **"Build my programme" doesn't build instantly.** The generator also needs your equipment, experience, session length and so on — this screen can only pre-fill two of those answers and had to say so on screen, rather than imply it does more than it does.
- Visual design (illustration, gradient, colours) intentionally not copied — plain app styling throughout, per your note.

## Not done (flagging, not forgotten)

- **Programmes tab** still shows the old placeholder "8 Week Strength" plan — out of scope for this slice. It's a bigger fix than Home was: that tab is built entirely on an older, unrelated data model (multi-week schedule) rather than the rotation model Strength and the generator actually use, so there's no "week" to show for a real programme there yet.

## Questions for you

- Happy with the four starting choices and their wording (Get stronger / Build muscle / General fitness / Circuits)?
- Happy with "Build my programme" leading into a few more questions rather than building instantly? An alternative would be asking for equipment/experience/etc. right on this same screen, which is more building work.
- Want the Programmes tab's real-plan fix queued next, now that Home's done?
