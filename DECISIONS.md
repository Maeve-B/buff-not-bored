# Decisions

> Append-only record of non-obvious trade-offs. Add an entry when a slice makes a call that a future reader would otherwise have to rediscover. Never rewrite old entries; supersede them with a new one.
>
> Earlier history: `PHASE_3_NOTES.md` (known engine limitations) and `EXERCISE_AUDIT.md` (library audit). Product decisions live in `PRODUCT_SPEC.md` §14.
>
> Restored 2026-12-14: D-001–D-019 were lost on 2026-10-28 when a merge conflict (`0afb293`, "Merge branch 'main' into chore/generator-in-mvp") was resolved by deleting this file instead of combining both sides. Recovered from git history (commits `ed78273` and `5b37535`); only D-020–D-022, added after the deletion, survived in the working copy.

## Entry format
```
### D-NNN · <short title> (YYYY-MM-DD, PR #n)
- Context: what forced the choice
- Decision: what we chose
- Alternatives: what we didn't, and why
- Revisit if: the condition that would change it
```

### D-001 · BACKLOG.md is the only tracker (2026-10-18)
- Context: `ARCHITECTURE.md` §10 and the checklist in `BUILD_WORKFLOW.md` both tracked progress and went stale.
- Decision: `ROADMAP.md` (owned by Maeve) holds direction; `BACKLOG.md` (maintained by the agent, reconciled against git each run) holds status. The other trackers are removed or frozen.
- Alternatives: GitHub Issues or Todoist, which would split the source of truth away from the repo.
- Revisit if: more than one agent or person works on the repo at once.

### D-002 · Keep the v1 seven groups for now (2026-10-18)
- Context: today's "I'm bored" and shorter-workout features run on the v1 seven body-part groups.
- Decision: keep them alongside the §9.1 movement patterns until slot-based refresh (Phase 3).
- Revisit if: slot-based refresh lands.

### D-003 · All personal weights start blank (2026-10-18)
- Context: moving `starting_weight` out of the library (S-002).
- Decision: v1 seed weights are not carried over. Maeve enters each weight at first use, to test that flow.
- Alternatives: carrying over the old seed weights as current weights.

### D-004 · Strength mode uses the strength goal defaults (2026-10-18) — superseded by D-010
- Decision: Strength mode prescribes compound 3 × 5 and isolation 3 × 8–12 (§6.3, spec decision 1).

### D-005 · Re-tagged library values get a review table (2026-10-18)
- Decision: S-001 values (increments, joint-stress tags and so on) are flagged for review and shown in a one-page table in the review pack.

### D-006 · The nudge works from reps until set feedback exists (2026-10-18)
- Context: Strength logging doesn't capture Easy/Good/… yet; that arrives with set logging in Phase 1.
- Decision: the S-004 trigger uses the reps rule only for now. The feedback rule is built and tested, but has no input until then.

### D-007 · Weight moves in 0.25 kg steps (2026-10-18, S-001)
- Context: Maeve wants weight jumps as small as 0.25 kg, and flexible.
- Decision: every loaded exercise offers jumps starting at 0.25 kg (barbell 0.25/0.5/1/2.5/5, dumbbells 0.25/0.5/1/2/2.5), and every increment is a multiple of 0.25 kg. Typed weight fields (Strength sets, exercise weight form) accept any 0.25 kg step. The circuit's tap-only stepper keeps its larger tap size to protect one-or-two-tap logging (§3.9).
- Revisit if: the Phase 1 set-logging design sets a different tap size, or the nudge (S-004) needs fewer chips than the options list.

### D-008 · How a first-use weight becomes your weight (2026-10-18, S-002)
- Context: weights start blank (D-003), and the app must never change a prescribed load by itself (§3.3).
- Decision: your weight lives in the exercise's capability (the exercise page). The first weight you log for a loaded exercise with no weight is saved there as a manual entry; the server re-checks and never overwrites an existing weight. After that, logged weights are session facts only. A workout in progress is never re-prescribed.
- Alternatives: a separate "user exercise state" table (unnecessary while the capability already holds the current weight); updating your weight from every logged session (breaks §3.3).
- Revisit if: multi-user arrives (capability gains a user id), or the progression nudge needs its own record of accepted increases.

### D-009 · Reps always come before weight (2026-10-18, Maeve)
- Decision: everywhere a set is entered or shown, reps come first and weight second ("20 reps × 20 kg"). Strength sets already do; Circuit and the logged-set text follow in S-004.

### D-010 · Preset Programme 1 comes forward and replaces the old Strength session (2026-10-21, Maeve)
- Context: the old 26-exercise Strength session isn't a real programme; Maeve's Mon/Wed/Fri programme is Preset Programme 1 (§10.1), planned for Phase 1.
- Decision: build Preset 1's exercises (S-003) and the programme (S-004) now, ahead of the progression nudge. Drop the "correct rep, set and rest defaults" slice: presets carry their own numbers, and the §6.3 goal defaults belong to Phase 2's generator. Rest is shown as information only: no timer, nothing enforced.
- Alternatives: tuning the old session's defaults first (effort spent on a session about to be replaced).

### D-011 · Preset 1 starts blank and follows the rotation (2026-10-21, Maeve)
- Decision: every Preset 1 weight starts blank, including those listed in §10.1 (D-003 kept). Today shows the next session due in the Mon → Wed → Fri rotation, whatever the calendar day, with no rest-day note; you can pick any of the three.
- Detail (S-004, Maeve): the reps box starts at the bottom of the range. The rotation moves on once a session has at least one logged set, whether or not you tapped Finish. Rest is worded as a recommendation ("Recommended rest 2–3 min").

### D-012 · Preset 1's exercises join the library; Circuit and classic Strength keep the original 33 (2026-10-21, S-003)
- Context: the "I'm bored" refresh and swaps draw on the whole library, so new gym exercises would leak into Circuit.
- Decision: the library holds every exercise; Circuit and the classic Strength session draw only on the original 33. Squats, Deadlifts and Flat DB Press are renamed Back Squat, Conventional Deadlift and DB Bench Press (Maeve). Assisted exercises have no separate light alternative: their lighter version is more assistance. Leg Curl is filed under the hinge pattern until the spec has a knee-flexion pattern. Cable and machine stacks offer the barbell jumps, from 0.25 kg (D-007).
- Revisit if: Phase 1's "quick workout: full body with swap" wants the gym exercises.

### D-013 · Home and Programmes wait for the Home design (2026-10-21, Maeve, S-004)
- Context: Home's "Your Programme" card and the Programmes screen run on the old seeded "8 Week Strength" (Mon/Wed) schedule.
- Decision: leave both untouched until Maeve designs Home. Strength runs Preset 1 on its own rotation, read from saved workouts; Home's Start button still opens Strength.
- Revisit when: the Home design lands.

### D-014 · The progression nudge is a notification, judged on one session (2026-10-26, Maeve, S-005)
- Decision: for a rep (or seconds) range, you're ready to progress when every set of one session reached the top of the range at no less than your current weight (no more than your current assistance). Otherwise the app suggests more reps or a longer hold. It's information only: options come from the exercise's real jumps, and you change your weight yourself on the exercise page. Nothing changes a weight automatically (§3.3).
- Also: assistance cuts larger than your current assistance aren't offered. A set logged with no weight doesn't count.
- Next time (Maeve, 2026-10-26): the "ready" message also shows when you next do the exercise, from your last finished workout with it, until you change that weight. On the overview it links to the exercise page; on the exercise card mid-workout it has no link, because a change made then applies from the next session (§3.3).
- Circuit keeps percentage progression (§3.3), now rounded to 0.25 kg steps like everything else (D-007).
- Alternatives: §7.4's general "two sessions in a row" rule (kept for any future fixed-rep load nudge); buttons that change the weight (Phase 1's design-first nudge screen).

### D-015 · kg or lb: one unit everywhere, weights stored in kg (2026-10-26, Maeve, S-006)
- Decision: a single weight unit, chosen in Settings and saved in the database (one settings row until multi-user accounts), so every device agrees. Weights stay stored in kg; lb is only how they're shown and entered. kg moves in 0.25 kg steps; lb in 0.5 lb steps, with jumps of +0.5 / +1 / +2.5 / +5 lb and Circuit taps of 5 lb (barbell) / 1 lb.
- Because 0.5 lb is finer than 0.25 kg, a weight entered in lb is stored to the gram, not rounded to 0.25 kg, so 45.5 lb stays 45.5 lb. Your own weight is never rounded when it's prescribed (only session adjustments land on the 0.25 kg step). A weight shown in lb and logged back unchanged keeps its exact kg.
- Consequence: a weight entered in lb, viewed in kg, is shown to the nearest 0.25 kg (88 lb reads as 40 kg; stored as 39.916 kg).
- The ⚙️ button opens Settings (Maeve), which links to Exercises. If the database can't be reached, the app shows kg rather than failing.
- Alternatives: a per-device setting (no schema change, but phone and laptop could disagree); rounding lb entries to 0.25 kg (45.5 lb would drift).

### D-016 · Scoped generator: the open choices (2026-10-26, Maeve, R-01 item 12)
- **Impossible patterns:** when equipment or a limitation makes a weekly pattern impossible (for example dumbbells only → no vertical pull), the programme records an explained gap rather than refusing; the rule checker accepts "covered or explained".
- **Light alternative:** where an exercise has none, the light day uses §6.6's other option, the same exercise with one fewer set, and says so.
- **Timing:** the engine-only slices start now; the review screens wait until logging is in.
- **General fitness (§6.3 has no row):** compound 3 × 8–10, isolation 2–3 × 10–15, rest 60–120 s.
- **Sets by experience:** beginner 2, intermediate 3, advanced 3–4.
- **Emphasis:** one extra slot per session in the emphasised pattern (glutes → hip extension, core → an extra core slot, pull-up → pull-up work first).
- **Session length:** caps each session's exercises so the estimated time fits (sets × work + recommended rest); any cut is explained.
- **Days:** preferred days, spaced per §6.2, become a suggested schedule; the app keeps the next-due rotation (D-011).

### D-017 · Your training needs: what's asked and how experience is worked out (2026-10-28, Maeve, S-008)
- Decision: the profile asks for a goal (strength, hypertrophy or general fitness; endurance waits for Phase 2), an optional emphasis (glutes, core or pull-up), three experience questions, 2–4 days a week with optional preferred days, session length, equipment (with your heaviest dumbbell), limitations by joint plus a note, avoid and favourite exercises, and likes and dislikes. It's saved in the database, one profile, with whether it came from the form or the chat and when you confirmed it. Experience level isn't stored; it's worked out from the answers.
- Experience level follows NSCA's training age: under 2 months → beginner, 2–12 months → intermediate, a year or more → advanced. It steps down one level (never two) if technique confidence is low, or if the training wasn't with free weights, since the programme is built on free-weight lifts. (Both steps confirmed by Maeve, 2026-10-28.)
- "Bodyweight" can be ticked alongside other equipment, such as a pull-up bar or bands; the spec doesn't make it exclusive. Free-text notes are kept to 500 characters.

### D-018 · A conversation on the home screen, and adapting from check-ins in Phase 1 (2026-10-28, Maeve)
- Context: after trying the needs form, Maeve wants a conversational style on the home screen, one question at a time, and the app using the book to adapt the programme.
- Decision:
  - New users get a setup conversation on Home that asks the needs questions one at a time and fills in the same profile as the form (S-008).
  - Returning users get a check-in conversation (sleep, energy, soreness, pain).
  - It's scripted first; the AI chat comes later for free-text answers. The engine applies the book's rules (§6.6); the conversation only asks and explains (§4.1).
  - The check-in, light-day offer, pain handling and repeated-failure handling move into Phase 1. Deloads and the overreaching watch stay in Phase 2.
  - A working skeleton of the home conversation is built now, ahead of the Home design (relaxing D-013 for this part of Home only).
  - The needs form stays in Settings for editing your answers.
- Spec: §5.1, §5.2, §6.6, §12 Phase 1 items 9, 10 and 13, §14 decision 9.

### D-019 · One programme at a time (2026-10-28, Maeve)
- Decision: you always have exactly one programme, "your programme". It starts as Preset Programme 1. It changes only when you choose: regenerate from your training needs, review it and accept (replacing it), or swap a slot in the review. There's no free-form editing in Phase 1.
- Replaced versions are kept for history and progress, and every workout already records which programme and session it came from, but there's no list to switch back from.
- Check-ins adapt today's session only (light day, pain swaps); they never rewrite your programme (§3.3).
- Alternatives: a library of saved programmes with an "active" one (the original S-012 plan).

### D-020 · The setup conversation: one question at a time, your place kept (2026-10-28, Maeve, S-015)
- Decision: until your training needs are saved, Home opens with a scripted conversation that asks the needs questions one at a time. Optional questions have Skip; questions only appear when they apply (heaviest dumbbell, a note about limitations). Avoid and favourite exercises use progressive disclosure: "Any?" first, then a search. It ends on a summary where any answer can be changed, then Save: "Saved. Your programme comes next."
- Your place is saved in the database after every step (one row, a small schema change Maeve approved), so it resumes on any device. "Not now" pauses it; Home then offers "Carry on". Saving the profile (here or from the Settings form) ends the conversation.
- The script (order, which questions apply, the checks) is in the engine; the wording is in the app, for Maeve to rewrite.
- Alternatives: keeping the place on this device only (no schema change, but no resuming elsewhere).

### D-021 · The daily check-in (2026-10-28, Maeve, S-016)
- Decision: once you're set up, the first visit to Home each day opens with a check-in, one tap per question: sleep (Badly / OK / Well), energy (Low / OK / High), soreness (Not at all / A bit / Very) and pain (No / Yes → where: knee, lower back, shoulder, wrist, elbow, hip; the same six areas as limitations and the library's joint-stress tags). "Not today" skips it for the day. Home then shows a one-line "Checked in today" summary with Change.
- One check-in per day is saved in the database (a new table, Maeve approved). Nothing adapts from it yet (S-018).
- No check-in on the day you first set up: there's nothing to "welcome back" from yet (S-016 review).
- "Today" is the calendar day of the computer running the app (fine locally; noted in the backlog for hosting).

### D-022 · The §10.2 starter library is in; light alternatives can point anywhere (2026-10-28, Maeve, S-009)
- Decision: 31 exercises are added, completing §10.2, with joint-stress tags by common coaching sense (Maeve to check in the review table), light alternatives wherever a lighter same-pattern option exists, and the pull-up ladder linked (§10.3). Bands count as equipment you tick, done in open space.
- Light alternatives and ladder links on the original 33 may now point to newer exercises (for example Back Squat → Goblet Squat, Push-Ups ← Incline Push-Up). D-012's "the classic 33 stand on their own" is relaxed for those links only: Circuit's swaps and refreshes still draw on the classic 33 alone, and a test checks it.
- Assisted pull-ups (band or machine) and trunk-flexion core work (crunch, hanging knee raise, captain's chair) each get their own swap groups, so they're never swapped one-for-one with a full pull-up or a plank. Dead hang and scapular pull-up don't count towards vertical-pull coverage (only compound exercises do, S-011).
- Band-assisted pull-up is a bodyweight ladder exercise (progress by band, not a logged weight). Ab crunch and hanging knee raise are filed under anti-extension, as §9.1 has no trunk-flexion pattern.

### D-023 · The shared programme shape and rule checker: the open calls (2026-12-14, S-010)
- Context: `PresetProgramme` (S-004) didn't yet carry §9.3's `source`/`goal`/`emphasis`/`explanations`, and no automatic checker existed for §6.4's hard rules. Preset Programme 1 is the only data this checker has been run against so far.
- Decision — shape: extended the existing `PresetProgramme` type in place rather than introducing a new name (a v1 `ProgrammeTemplate` already exists, parked per D-002; renaming either would be unnecessary churn). `goal`/`emphasis`/`trainingStatusTarget` reuse the needs-profile vocabularies (S-008) directly. `goal` is one value per §6.1's "one primary goal" rule: Preset 1 is `"strength"`, even though §10.1 calls it "strength and muscle" — the muscle-building work is accessory, not primary. `emphasis` is an array on `Programme` (matching §9.3's `emphasis[]` and Preset 1's three emphases) even though `NeedsProfile.emphasis` stays singular — different entities, no need to match cardinality.
- Decision — pattern coverage (rule 3) counts only compound exercises, matching the convention `data/exercise-profiles.ts` already states for vertical pull (dead hang/scapular pull-up don't count). Applied uniformly, this makes "core" coverage an **explained gap for every programme**, preset or generated, because no compound core-pattern exercise exists anywhere in the library today — confirmed by checking every anti_extension/anti_rotation/lateral_flexion/rotation entry in `exercise-profiles.ts`. This is the correct D-016 outcome (impossible-under-the-library-as-it-stands → explained, not a violation), not a defect in Preset 1 or in the checker.
- Decision — rules 1 and 2 needed narrowing to let Preset 1 itself pass, since a literal reading fails against the spec's own worked example: assisted/ladder skill work (`loadDirection: reduce_assistance`, e.g. assisted pull-up → assisted dead hang, deliberately paired per §10.1's "priority skill" note) and loaded carries (Farmer Carry, placed last as conditioning) are excluded from rule 1's compound-before-isolation ordering check. Rule 2 (no adjacent same-muscle work) only fires when at least one side is isolation — two adjacent compound lifts sharing a muscle (Hip Thrust Machine → Leg Press, both glutes) is ordinary programming, not the redundant work the rule means to catch.
- Decision — rule 4 ("respect avoids and limitation tags") checks two distinct constraints: an explicit avoid-exercise-id list (needs profile §6.1) and joint/region limitation tags, both via one `isEligible` check so an avoided exercise is never offered as a coverage candidate either.
- Alternatives considered: a stricter rule 1/2 reading with no exceptions (rejected — fails Preset 1, the spec's own reference programme); a separate `Programme` type instead of extending `PresetProgramme` (rejected — more churn for no behaviour difference).
- Revisit if: the library ever gains a compound core-pattern exercise (core coverage should then stop being an automatic gap); a slot gains an explicit "deliberate pairing" or "priority skill" flag (the `reduce_assistance`/`carry` exclusions in rules 1–2 could then generalise instead of keying off those two specific fields).

### D-027 · Light day: picking a light alternative by shape, and remembering your choice (2026-12-14, agent, S-017; updated 2026-12-21, Maeve)
- Decision: lightening a session tries every one of an exercise's light alternatives in order, using the first one prescribed the same way (reps vs. timed) as its slot — not just the first alternative listed. Back Squat's list, for example, starts with a timed bodyweight option that can't fill its reps-counted slot; skipping straight to a fallback would have ignored Goblet Squat and Leg Press, both reps-counted and both further down the same list. Only when nothing in the list fits does the exercise stay as-is with one fewer set (floor of one), per D-016.
- A light day's own results must never be read as a reason to go up, and must never become the "last time" a future session compares against. Both checks live where the readiness is actually computed — in the per-exercise "last time" nudge and in the end-of-workout summary — rather than one shared gate, since the two already read `isLightDay` from different places (the store, and the finished session itself).
- Update (2026-12-21, Maeve): the switch now remembers your last choice between sessions — if you turned it on, the next session starts with it on too, until you turn it off. Stored per-device in localStorage (no schema change, no server round trip), not synced across devices; carried through `startNewWorkout` instead of always resetting to off. Superseded the original decision to always default to off.
- Alternatives: resolving the alternative once Classic Strength and Circuit might ever share this logic for the same exercise — not needed yet, since Circuit's own swap/refresh system is unrelated to `lightAlternativeIds`.
- Revisit if: multi-device sync for this preference is ever wanted (would need a server-side home instead of localStorage).

<!-- Note (2026-12-21): numbered D-027 to avoid colliding with D-024/D-025/D-026 added on other in-flight branches (generator, programme storage, review screen) — renumber at merge time if the sequence has moved on by then. -->
