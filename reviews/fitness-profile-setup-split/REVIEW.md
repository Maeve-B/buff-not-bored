# Your fitness profile, separate from building a programme (S-024)

## What was built

- The old setup conversation asked everything in one flat list — things about *you* (experience, equipment, injuries) mixed in with things about *this one programme* (goal, extra focus, days, session length). It's now two clearly separate groups, in the order: goal first, then your whole fitness profile (including name, age, gender and whether you're pregnant or post-natal), then the rest of the programme questions.
- **Your fitness profile** is a new screen in Settings (replacing "Your training needs") — same question-by-question style, but only your profile answers. Editing it never touches your current programme.
- **"Build a new programme"**, once you already have a profile, opens straight on the goal question — no form screen first, and nothing pre-chosen. It reuses your saved profile and only asks the programme-section questions (goal, extra focus, days, session length) — it never re-asks your profile (name, age, equipment, and so on), since that's already saved. Not re-screenshotted this round since nothing about it changed.
- A short message marks the moment your profile ends and your programme questions begin, shown once per run.
- **It now actually reads as a chat, not a form with a summary table on top:**
  - Every question you've already answered stays visible above the one you're on, as its own turn — question above, your answer below it — the whole way through, not only at the very end. You can jump straight back to any earlier answer at any point and change it.
  - Every question now also carries a free-text box ("Or say it your way"), the same one the old Start screen had — read by the same plain-language parser, no outside AI. One typed message can answer several things at once; the chat applies whatever it understood and jumps straight to the next question it still can't answer. It's restricted to only the questions a given run actually asks — a quick Settings edit can't accidentally pick up an answer meant for building a programme.
  - **Your fitness profile** in Settings now opens straight on your saved answers, each with its own "Change" — not a step-by-step walk through all the questions again.
- Nothing is lost if you edit your profile in Settings while a "build a new programme" run is sitting paused elsewhere — whichever is more current always wins for anything that run isn't actively asking about.
- **A database change, not "none"** (corrected 2026-12-23 — the first pass of this review wrongly said there was no change): your fitness profile now also stores your **name**, **age**, **gender** and **whether you're currently pregnant or post-natal**. All four are optional and nullable — nothing is required, and an existing saved profile opens correctly with all four blank. None of the four changes what programme you get; pregnant/post-natal is the one exception, see below.
- Equipment is now asked as "Where do you train?" first — **Gym** (assumes a fully equipped gym, no checklist) or **At home** (a short real checklist: squat rack, a separate barbell tick, dumbbells, kettlebell, bench, pull-up bar, resistance bands — bodyweight is never a tick, since it's always available and is added automatically).
- The days-a-week and preferred-days questions are now one: tick the specific days you'll train, or just say how many if it doesn't matter which.
- Session length now offers "Recommend one for me" beside the five fixed lengths, worked out from your own answers (goal, experience, equipment, days a week) by actually building the programme those answers would give you and timing it.
- Two new focus options, **Hourglass** and **Inverted triangle**, bias the generator's exercise choices (not which pattern it picks) toward a named set of muscles.
- A pregnant/post-natal answer blocks generating, swapping or accepting a programme everywhere that happens, with advice to see a doctor or a qualified trainer, and lifts the moment the answer changes back.

## Screens, in flow order (retaken in full, 2026-12-23, against the current build)

### A brand-new user

1. ![Start screen](01-start-screen.png)
2. ![Goal and days a week picked](02-start-screen-goal-and-days-picked.png)
3. ![Name — the first fitness-profile question, right after goal](03-chat-name.png)
4. ![Age](04-chat-age.png)
5. ![Gender](05-chat-gender.png)
6. ![Pregnant or post-natal — the question itself; answered "Neither" here to carry on, see the blocked path separately below](06-chat-pregnancy-question.png)
7. ![How long you've been training](07-chat-training-duration.png)
8. ![What kind of training](08-chat-training-kind.png)
9. ![Technique confidence](09-chat-technique-confidence.png)
10. ![Experience result — "Thanks!", summarising the three answers above it](10-chat-experience-result.png)
11. ![Equipment: "Where do you train?" first](11-equipment-where-do-you-train.png)
12. ![At home shows the real checklist](12-equipment-home-checklist.png)
13. ![Ticked](13-equipment-home-checklist-ticked.png)
14. ![Limitations](14-chat-limitations.png)
15. ![Exercises to avoid](15-chat-avoid-exercises.png)
16. ![Favourites](16-chat-favourites.png)
17. ![Likes and dislikes](17-chat-likes-dislikes.png)
18. ![The "that's your profile done" message, then extra focus — both Hourglass and Inverted triangle shown, each with what they mean right there](18-chat-profile-done-plus-emphasis.png)
19. ![Days a week and preferred days, now one question](19-days-combined-question.png)
20. ![Ticked — Mon, Wed, Fri](20-days-combined-question-ticked.png)
21. ![Session length, before recommending](21-session-length-before-recommend.png)
22. ![Tapping "Recommend one for me" — shows the reason and highlights a length, still just one of the buttons so you see why before it's final](22-session-length-recommended.png)
23. ![The end — full transcript, including the new name/age/gender/pregnancy rows, the combined days answer, and the recommended session length, before Save](23-chat-summary-full-transcript.png)
24. ![Saved](24-chat-saved.png)

### Settings → Your fitness profile

25. ![Settings list](25-settings-list.png)
26. ![Opens straight on your saved answers — now including name, age, gender and the pregnancy question, each with its own "Change"](26-settings-profile-with-new-rows.png)
27. ![Tapping "Change" on the pregnancy answer drops it back in as the active question](27-settings-pregnancy-change-active.png)
28. ![Answering "Pregnant" returns straight to the review list with the new answer in place](28-settings-pregnancy-changed-back-to-review.png)
29. ![Saved](29-settings-pregnancy-saved.png)

### What a pregnant/post-natal answer leads to

30. ![The programme review screen refuses to generate — advice to see a doctor or a qualified trainer, and now a working "Change your answer" link straight back to the fitness-profile question, instead of the first pass's dead-end text](30-programme-review-pregnancy-blocked-with-link.png)

## Corrections from the coordinator's review of the first pass (2026-12-23)

### 1. Session length looked far too short (14 minutes) for a real session

Investigated by generating the actual profile behind that screenshot and printing every slot's estimated time. The math itself was right for what it modelled — `estimatedSlotSeconds` sums working-set time plus rest *between a single exercise's own sets*, using the same per-slot numbers the Workouts tab's cards already use — but that model has no notion of *moving to the next exercise* (walking over, loading different plates), which the Workouts tab's cards accept as a rough floor but a number stated in a sentence shouldn't. **Fixed**: `recommendSessionMinutes` now adds a flat 60-second allowance per exercise on top of the shared per-slot estimate, scoped to this recommendation only — `estimatedSlotSeconds` itself, and so the Workouts tab's own numbers already shown to Maeve, are unchanged. The same scenario now reads "comes to about 24 minutes" instead of 14 (screen 22 above). New domain tests cover both `estimatedSlotSeconds` and `recommendSessionMinutes` directly — there was no dedicated test file for this module before.

The 14-minute scenario itself was a real, if narrow, case: a beginner profile (training under 2 months) only gets 2 sets per exercise by the engine's own long-standing rule, and that particular saved profile had only barbell and dumbbells on file — five total slots at 2 sets each. Confirmed the same shape of session (5 slots) comes out even for an experienced lifter with a full gym; the gap was purely the missing transition time, not something specific to that one profile.

### 2. Focus-muscle counts in the first pass's "how big the difference is" section were wrong

Recounted all three weeks (no focus, Hourglass, Inverted triangle) with one explicit, consistent rule — a set counts toward a muscle if the exercise's own listed primary muscles include it — rather than the ad hoc count the first pass used. The corrected numbers:

- **No focus**, sets landing on Hourglass's target muscles (glutes, shoulders, upper back): **18**, not 15.
- **Hourglass** picked: **30** sets on its own target muscles, not 39 — a 67% increase, not "more than double".
- **No focus** against Inverted triangle's target muscles (shoulders, chest, upper back): also **18** (the two focuses' target sets overlap heavily on shoulders/upper back, so the baseline happens to be the same number).
- **Inverted triangle** picked: **30** sets on its own target muscles, not 36.

**What's lost**: both focuses drop the same two exercises from the week entirely — Barbell Curl and Tricep Kickbacks (generic arm-isolation accessory work) — replacing them with focus-specific accessory work (Lateral Raises, Front Raises for Hourglass; Bench Flyes, Front Raises for Inverted triangle, alongside swapping which rowing/squat variant is picked).

**A real inconsistency found while recounting, not previously reported**: picking a focus (Hourglass, Inverted triangle, or either of the pre-existing Core/Pull-up focuses) can add a sixth slot to a session beyond the usual five — the second of the two accessory slots only runs at all when a focus (any focus, old or new) is set. Whether it actually adds a slot on a given day depends on whether an eligible, non-conflicting exercise exists for that pattern that day, which is why the week-by-week slot count for Hourglass came out 6/5/5 and Inverted triangle 6/5/6 rather than a clean 6/6/6 (or 5/5/5) — this is why the "total sets per session is unchanged either way" line in the first pass's review was also wrong; it isn't. This exact behaviour (an extra slot on some days when an emphasis is set) already existed for the pre-existing Core and Pull-up focus options before this slice touched anything — Hourglass/Inverted triangle inherited it, rather than introducing it. The rule checker (`checkProgramme`) still reports zero violations and the same "explained gaps" count on all three weeks either way, so nothing about pattern coverage, core work or recovery is at risk — only the total week's set count varies by a slot or two depending on which days an eligible focus exercise exists. Logged in `BACKLOG.md` as a known nuance worth tightening later (making the slot-count change deterministic, one way or the other), not fixed in this round — it's a pre-existing quirk of the emphasis feature in general, not something introduced by Hourglass/Inverted triangle specifically, and fixing it is a generator-logic change beyond what this round of corrections asked for.

### 3. Pregnancy-blocked screen had no working link, and a stale subtitle/name

Fixed (screen 30 above): the review screen now links straight back to the fitness-profile question instead of showing dead "Change your answer here" text with nothing to tap. The review screen's subtitle now only appears once a programme is actually generated ("Generated from your fitness profile" — also fixed from the old "training needs" name); when blocked, there's no subtitle at all, since nothing was generated. Also fixed the same stale "training needs" wording in three other user-visible error messages that happened to use the pre-rename name.

### 4. Review pack showed the old separate days questions and no name/age/gender/pregnancy rows; "No database change" was wrong

The whole flow above (screens 01–30) is retaken fresh against the current build, replacing the entire previous pack rather than only the days/session-length screens — the previous pack's screenshots 01–22 predated the name/age/gender/pregnancy questions entirely, so retaking only 11–14 in isolation wouldn't have shown them in their real place in the conversation (right after goal, before training duration). See "A database change, not 'none'" above for the corrected, plain list of the new fields.

## How to try it yourself

- `pnpm --filter @buff-not-bored/web dev`, then open the app.
- For the brand-new-user flow, visit with no fitness profile saved yet.
- For the Settings flow, finish onboarding once first, then try Settings → "Your fitness profile".

## Deviations and open questions

- Kept to plain, unstyled layout throughout (design-first screen, per the agent guide) — styling is a separate pass later, same as the rest of the setup conversation.
- "Build a new programme"'s goal question offers three goals (Get stronger / Build muscle / General fitness) — it doesn't show the Start screen's fourth "Circuits" chip, because that chip was never a real goal to begin with; it's a shortcut straight to the fixed Circuit workout that bypasses the generator entirely, something only the Start screen's own form ever offered. Not new to this slice, just more visible now; lines up with the already-discussed, deferred direction of dropping Circuits as a goal chip.
- Known gap, flagged not fixed (`/code-review`, pre-existing, more reachable now that Settings shares the same save path): saving any fitness-profile edit still unconditionally clears a shared "paused build a new programme" draft, even an unrelated one left paused elsewhere. Needs its own, larger fix later.
- Known nuance, flagged not fixed this round (see correction 2 above): picking any focus option can add an extra slot to a session on some days but not others, depending on exercise-pool eligibility that day. Doesn't break any hard rule, but makes "how much extra volume you get" a little uneven across the week.
