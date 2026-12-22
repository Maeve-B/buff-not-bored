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
- Decision — rule 4 ("respect avoids and limitation tags") checks three constraints in practice, all via one `isEligible` check: an explicit avoid-exercise-id list (needs profile §6.1), joint/region limitation tags, and equipment the given constraints don't include — an avoided, limited or equipment-ineligible exercise is never offered as a coverage candidate either. (Corrected from "two distinct constraints" during S-011's review: the code always checked equipment too, only the comment was out of date.)
- Correction (2026-12-19, during S-011): `LOWER_BODY_PATTERNS` was missing `lunge_unilateral` — a session built around lunges, step-ups or split squats was wrongly flagged as missing a lower-body pattern. Fixed; lunge/split-squat work now counts as lower-body, alongside squat/hinge/hip-extension.
- Alternatives considered: a stricter rule 1/2 reading with no exceptions (rejected — fails Preset 1, the spec's own reference programme); a separate `Programme` type instead of extending `PresetProgramme` (rejected — more churn for no behaviour difference).
- Revisit if: the library ever gains a compound core-pattern exercise (core coverage should then stop being an automatic gap); a slot gains an explicit "deliberate pairing" or "priority skill" flag (the `reduce_assistance`/`carry` exclusions in rules 1–2 could then generalise instead of keying off those two specific fields).

### D-024 · The generator's Phase 1 shape and defaults (2026-12-19, S-011)
- Context: §6.1–§6.6 describe the programming rules in general; S-011 needed concrete defaults to turn a needs profile into an actual session-by-session programme.
- Decision — "general fitness" has no row in §6.3's load/rep/rest table (only strength, hypertrophy, muscular endurance and circuit), and muscular endurance isn't in Phase 1's goal vocabulary (`needs-profile.ts`'s `NEEDS_GOALS`). Treated as hypertrophy's rep range (8–12) and double-progression feel — the closest existing row — rather than inventing a new one. Revisit if Maeve wants general fitness to read as lighter/higher-rep than hypertrophy.
- Decision — sets: 2 for a beginner, 3 for intermediate/advanced, picked from §6.3's "1–3 / 3+" ranges as simple, deterministic defaults (not tuned per exercise or week yet).
- Decision — no splits yet even at 4 days/week, though §6.2 allows them from 4+: `needs-profile.ts`'s Phase 1 scope is explicitly full body only and collects no split preference, so the generator has nothing to build a split from. Every session is full body, varying which exercise and which specific pattern (squat vs hinge vs hip-extension vs lunge, horizontal vs vertical push/pull) fills each slot by day index, so a 3–4 day week rarely repeats the same exercise back-to-back and still reaches every weekly-coverage bucket the eligible library supports.
- Decision — no supersets and no faff scoring: both are soft/tiebreaker concerns per §6.4, not needed for a first generator to produce a valid, rule-passing programme.
- Decision — core is always included (one isolation exercise per session) even though it's always an explained gap against the hard coverage rule (D-023: no compound core-pattern exercise exists in the library) — matches Preset 1's own precedent and §6.4 rule 3's intent that every session touch core.
- Revisit if: Maeve wants the generator to vary session length by adding/removing accessory slots based on `sessionMinutes` rather than a fixed slot count (deferred — Phase 1 keeps every session the same shape: 3 compound + up to 2 isolation); or wants splits once a split preference is collected.

### D-025 · Storing and activating a programme (2026-12-19, Maeve, S-012)
- Context: S-011's generator can produce a `PresetProgramme`, but nothing persisted which programme was actually yours, or let Strength run anything other than code-defined Preset Programme 1.
- Decision — schema (approved by Maeve before the migration was run): one new table, `programmes`, holding the `PresetProgramme` shape (S-010) plus `isActive`/`replacedAt`/`createdAt`. Preset Programme 1 itself is NOT seeded into it — `getActiveProgramme` falls back to the code-defined constant directly when no row is active, so the table starts empty and nothing changes for anyone until a generated programme is actually accepted.
- Decision — accepting is one-way: `acceptProgramme` marks any current active row replaced (kept, never deleted) and inserts the new one as active, in one transaction. There is no "switch back" to a replaced row (matches D-019); a replaced row's id stays valid for history/progress lookups, it's just never offered as a programme to switch to again.
- Decision — the database row's own id (not the domain object's `programme.id`) is what identifies an accepted programme going forward: `generateProgramme` always returns the fixed id `"generated-programme"` (S-011, deterministic output), which would collide across multiple accepted programmes if reused as the table's primary key. Each acceptance gets its own real id.
- Decision — no "accept" screen in this slice: `acceptProgramme` exists and is tested at the repository level, but nothing in the UI calls it yet. That arrives with S-013 (the review-and-accept screen). The Strength-side wiring (overview, active workout, rotation, last-time) all read whichever programme is active, so it's already correct for whenever S-013 starts calling it.
- Revisit if: concurrent accepts ever become reachable (two tabs, retried requests) — `acceptProgramme`'s "mark old inactive, insert new active" isn't wrapped in a row lock beyond the transaction, so two simultaneous accepts could both end up active. Not a real risk in a single-user app today.

### D-026 · Reviewing and accepting a generated programme (2026-12-21, S-013)
- Context: S-012 built the storage, but nothing in the UI called `acceptProgramme` yet. S-013 adds the review screen itself: sessions, slots, explanations, accept or regenerate.
- Decision — "Accept" re-derives the programme from your saved profile on the server and re-checks it against the §6.4 rule checker, rather than trusting whatever programme object the client last displayed (CLAUDE.md rule 2: the engine decides, not the client). Since the generator is deterministic (S-011), this matches what you were shown as long as your profile hasn't changed in between.
- Decision — "Regenerate" re-runs the generator against your current profile. Because the generator is deterministic, this gives back the *same* programme unless your training needs changed since you opened the screen — there's no randomness to vary. Flagged for Maeve in the review note; a real "give me a different one" needs a source of intentional variation that doesn't exist yet.
- Decision — the setup conversation's "done" screen now links to this review screen ("Review your programme") instead of ending on its own, per the spec note that it should go on to generate → review → accept.
- Known, left as-is: `strength-store.ts`'s `applyProgramme` resets `sessionChosen` whenever the active programme's id changes, even if you'd already picked a day in this tab — a two-tab race (accept in one tab while the other has a day picked) could silently clear that pick. Not a real risk for a single-user app today; revisit if multi-tab or multi-device use becomes common.
- Revisit if: Maeve wants regenerate to actually vary (would need a documented source of variation — e.g. shuffling which eligible exercise fills a slot — added to the generator, not just this screen).

<!-- Numbered D-028 to steer clear of D-027 (feature/light-day) and other in-flight branches; may need renumbering when every branch lands on main. -->
### D-028 · Swapping a slot before accepting (2026-12-21, S-014)
- Context: S-013's review screen shows the generated programme but offers no way to change a single exercise before accepting it, other than Regenerate (which can't vary, D-026) or starting over on your training needs.
- Decision — candidates for a slot come from the same "swap group" first (equivalent-stimulus alternatives, the same vocabulary the light-day and "I'm bored" refresh features already use), falling back to the same movement pattern when an exercise has no swap group. Filtered by your equipment, limitations and explicit avoids, and never an exercise already used elsewhere in that session.
- Decision — the review screen only ever sends an *intent* ("swap this exercise for that one"); `acceptGeneratedProgramme` re-derives the programme from your profile server-side as before (D-026) and then re-validates and applies each swap itself, rather than trusting the client's edited programme (CLAUDE.md rule 2). An invalid or stale swap (e.g. the exercise it targets no longer exists in a freshly regenerated programme) fails the whole accept with a plain error, rather than silently dropping it.
- Decision — picking a candidate for one slot is accounted for immediately when looking up candidates for another slot in the same session, so you can't pick the same exercise for two slots and only find out at Accept time.
- Revisit if: the swap picker should explain *why* each candidate is offered (today it's a plain name list, matching the rest of this design-first screen).

### D-029 · Repeated failure: feedback and the hold/reduce/swap check-in (2026-12-21, Maeve, S-019)
- Context: spec §6.6 says two consecutive "Too hard"/"Failed" sessions on an exercise should offer hold/reduce/swap — but real per-set feedback (§7.1's `feedback` field, alongside `WorkoutSet.actualWeight`/`actualReps`) has no schema column or capture UI yet; that's CLAUDE.md's "set logging" design-first item, still undesigned. Maeve approved proceeding with a barebones version of the whole chain (2026-12-21) rather than waiting for that design.
- Decision — feedback is recorded once per exercise per session (not per set), on the Strength summary screen right after finishing, as a plain five-button picker (Easy/Good/Hard/Too hard/Failed, reusing the existing `Feedback` vocabulary from the progression nudge, `progression-engine.ts`).
- Decision — kept device-local in `localStorage` (`lib/exercise-feedback.ts`), not the database, the same pattern as light day's remembered choice (D-030) — no schema change for this barebones pass. Only the last two sessions' feedback per exercise are kept, since that's all the check matches against.
- Decision — picking hold, reduce or swap just records a plain acknowledgement and clears that exercise's feedback history, so it won't immediately prompt again; none of the three choices changes a prescribed weight or exercise automatically (spec §3.3) — "reduce" and "swap" are reminders to act on next time, not actions themselves yet.
- Revisit if: real per-set feedback gets designed and given a schema — this device-local stand-in should then read from that instead, and the picker likely moves to be per-set rather than per-exercise-per-session.

### D-030 · Light day: picking a light alternative by shape, and remembering your choice (2026-12-14, agent, S-017; updated 2026-12-21, Maeve)
- Decision: lightening a session tries every one of an exercise's light alternatives in order, using the first one prescribed the same way (reps vs. timed) as its slot — not just the first alternative listed. Back Squat's list, for example, starts with a timed bodyweight option that can't fill its reps-counted slot; skipping straight to a fallback would have ignored Goblet Squat and Leg Press, both reps-counted and both further down the same list. Only when nothing in the list fits does the exercise stay as-is with one fewer set (floor of one), per D-016.
- A light day's own results must never be read as a reason to go up, and must never become the "last time" a future session compares against. Both checks live where the readiness is actually computed — in the per-exercise "last time" nudge and in the end-of-workout summary — rather than one shared gate, since the two already read `isLightDay` from different places (the store, and the finished session itself).
- Update (2026-12-21, Maeve): the switch now remembers your last choice between sessions — if you turned it on, the next session starts with it on too, until you turn it off. Stored per-device in localStorage (no schema change, no server round trip), not synced across devices; carried through `startNewWorkout` instead of always resetting to off. Superseded the original decision to always default to off.
- Alternatives: resolving the alternative once Classic Strength and Circuit might ever share this logic for the same exercise — not needed yet, since Circuit's own swap/refresh system is unrelated to `lightAlternativeIds`.
- Revisit if: multi-device sync for this preference is ever wanted (would need a server-side home instead of localStorage).

### D-031 · History keeps duration and the heaviest weight after a reload (2026-12-22, Maeve, PR #34)
- Context: every set's actual weight and reps/duration were already stored in full in `workout_sets` (never lost) — but how long a session took only ever lived in the browser tab's memory, so it, and the "X/Y done" summary, vanished on reload for any workout not finished in the current tab (logged in BACKLOG.md's Discovered section). Maeve asked to keep duration, sets and weight (2026-12-22): "keep every workouts duration and sets. And weight, that's important."
- Decision — one new nullable column, `Workout.durationMs`, set once at completion from the same `completedAt - startedAt` the in-tab completion screen already computes; never recomputed or guessed for a workout saved before this column existed (shows as absent, not zero).
- Decision — the History list's database read (`listWorkoutSummaries`) now also reads back each workout's sets to compute the same two stats the in-tab view already shows for a just-finished session: sets done out of total, and the heaviest weight actually logged on a completed set (`topWeightKg`) — kept as plain counts/one number, not the full per-set detail `getWorkoutById` returns, so the list stays a lightweight projection.
- Decision — "weight" surfaces in History as the single heaviest completed-set weight for the session ("Top set 20kg"), not a training-volume total — the simplest single number that answers "what did I lift," without inventing a new stat this app didn't have before.
- Revisit if: Maeve wants more than one weight figure in History (e.g. per exercise), or wants it unit-aware for dumbbell-pair exercises (today it shows the stored per-dumbbell number plain, same as everywhere else weight is shown before the "each" suffix is added).

### D-032 · The setup chat reads free text with our own code, not an AI model (2026-12-22, Maeve, S-021)
- Context: §5.14 planned an AI chat for the needs analysis, with a running per-use cost (an outside model provider). Offered Maeve a plan with model options and prices; she chose instead: "can we try without haiku for now, using a chat we build using the book?"
- Decision — `parseFreeTextSetup` (`packages/domain`) is plain phrase/keyword matching against the book-based needs-profile vocabulary (goal/emphasis, equipment, limitation tags), plus small numeric/phrase readers for days a week and session length — no outside API call, no account, no running cost.
- Decision — it never guesses training duration, kind of training or technique confidence (what sets your experience level and therefore how hard the programme starts) from text; those are always asked directly, since getting them wrong matters more than the others.
- Decision — anything it notices but can't structure confidently (an "avoid" mention that doesn't match a library exercise) is kept as a plain-language note rather than dropped, so nothing typed disappears silently.
- Decision — kept as one pure, standalone function, separate from the chat's UI and from the existing scripted conversation it feeds, so a real AI model could later replace just this piece (§5.14 Phase 4) without a rebuild.
- Revisit if: Maeve wants a real AI model here after all (the earlier cost options still stand) — only this file would need replacing.

### D-033 · Fix: "Build a new programme" never handed off to the setup questions for an existing user (2026-12-22, Maeve, reported via "it keeps getting stuck")
- Context: once you already have an accepted programme, tapping "Build a new programme" (`/programme/new`) saved a conversation draft correctly, but the page always rendered the Start screen unconditionally — it never checked for the draft it had just created, so the "Starting…" button had nothing to hand off to and stayed disabled forever. Root's own Home (`app/page.tsx`) avoids this because it only shows the Start screen while `!hasProfile`; `/programme/new` exists precisely for someone who already has a profile, so that gate doesn't apply there.
- Decision — `/programme/new` now loads the setup state itself and renders the question-by-question setup whenever a draft exists, same as Home does for a brand-new user; the Start screen only when there's no draft yet.
- Decision — a paused draft (you tapped "Not now") is un-paused and resumed here rather than sent back to Home, since this route has no resume prompt of its own for someone who already has a programme — redirecting to Home would have left no way back in except retyping everything, which is the same class of dead end as the original bug.
- Decision — also added a safety-net timeout on the Start screen's own "Starting…" button (independent of the above): if the page it hands off to hasn't taken over within 6 seconds, the button re-enables with a "couldn't start, try again" message instead of staying stuck indefinitely, in case of a slow or failed page load for any reason.
- Decision — the free-text reader (`parseFreeTextSetup`) now also recognises "whole body"/"full body" and "suggest something for me"/"you decide"/"whatever works" as general fitness (no specific goal named), shown back to you for confirmation like everything else it reads — it previously caught nothing from a very ordinary sentence like "I want to work my whole body, suggest something for me".
- Revisit if: a resume prompt is ever added to Home for an existing-profile user's paused "build a new programme" draft — the un-pause-and-resume behaviour here would then want to match it.

### D-037 · Your fitness profile and building a programme are different questions, same chat component (2026-12-22, Maeve, S-024)
- Context: Maeve flagged that the setup conversation's single flat list of questions didn't make sense as written — "This text based input is how one builds a program, no? ... Is this their profile?" It was actually two different kinds of thing: long-lived answers about you (experience, equipment, limitations, exercises to avoid/favourite), and answers that are really about this one programme (goal, extra focus, days, session length). She confirmed the split and that both should keep the same one-question-at-a-time chat style, including when reusing a saved profile ("please ensure that building a program will follow the same chat like principle"), and that the two lists must stay completely separate ("building a program has different questions to the fitness profile").
- Decision — tagged every existing step in the step-engine (`packages/domain`'s `needs-conversation.ts`) with a `section: "profile" | "programme"`, and reordered `STEP_IDS` so goal comes first, then the whole profile block together, then the rest of the programme questions — rather than building a second, parallel question list. `PROFILE_STEP_IDS` and `PROGRAMME_STEP_IDS` are derived from that tagging, not hand-maintained separately.
- Decision — the five step-engine functions (`applicableSteps`, `nextStepId`, `previousStepId`, `questionProgress`, `afterAnswer`) take an optional `universe` (defaulting to the full list), so one engine can run three different runs: full onboarding, "your fitness profile" in Settings (profile questions only), and "build a new programme" (goal, then whatever the saved profile never answered, then the rest of the programme questions) — `programmeUniverse(savedProfile)` computes that last one fresh from the current saved profile every time, rather than storing a run's shape anywhere.
- Decision — no schema change. A profile is still one row, saved wholesale; reusing it for a new programme, or editing just the profile in Settings, both work by only asking a restricted set of questions and relying on `finishConversation` (the server action) to merge in the current saved profile for anything this particular run didn't ask — never a frozen copy taken when the run started. This is what keeps a Settings edit safe from being silently reverted by an old paused "build a new programme" draft, and keeps "build a new programme" safe from reverting a Settings edit made while it sat paused.
- Decision — the moment the profile ends and the programme begins is marked once, with a plain banner ("That's your fitness profile. Now let's build your programme.") — shown the first time it's crossed in a sitting, never again if you go back into the profile or jump to a question via a summary "Change" link, and worded so it never claims something's been saved before you've actually pressed Save.
- Decision — "Build a new programme" no longer shows the Start screen's goal/days form first for someone who already has a profile; it opens straight on the goal question of the same chat, since a form-then-chat hand-off isn't "the same chat-like principle" Maeve asked for. A brand-new user (no profile yet) still sees the Start screen, since there's nothing yet to skip to.
- Alternatives considered: storing a "mode" on the existing conversation-drafts row to know what kind of run a paused draft belongs to — not needed (and would have been a schema change, an escalation item): a user who already has a profile can only ever be in a "programme-only" run, so the right question set can always be recomputed from the current profile rather than remembered.
- Deferred to later slices (flagged in the review note, not decided here): the equipment "where do you train?" rework; splitting training kind into Cardio/Classes and dropping Machines; "Hourglass"/"Inverted triangle" as named focus options and the generator change behind them; pregnancy/post-natal handling; name/age/gender; a "recommend a session length for me" option; combining the days-a-week and preferred-days steps.
- Revisit if: a future slice adds a stored "mode" for some other reason — the drafts-table design decision above would then need re-checking, not just reused.

### D-034 · The Workouts tab's standalone workouts: Full Body via the generator, Core Blast by picking one exercise per pattern (2026-12-22, Maeve, S-023)
- Context: Maeve asked for a "Full body" workout and more from the library ("Core blast etc") in the new Workouts tab, on top of Preset Programme 1's three sessions and Circuit. The spec's generator (S-011) only ever builds full-body sessions from a real needs profile, and has no notion of a muscle-group-only session at all.
- Decision — Full Body calls the real generator (`generateProgramme`) with a fixed, generic profile (intermediate, general fitness, every piece of equipment available, no emphasis) rather than inventing a parallel way to pick exercises — the exact same engine rules (order, sets, reps) a real person's generated programme gets.
- Decision — Core Blast has no generator to call (core has no compound pattern at all, so there's nothing for the full-body generator's bucket logic to extend to a core-only session). Built instead as one isolation exercise per core movement pattern the library has (anti-extension, anti-rotation, lateral flexion, rotation), at the same 8–12 rep / 3-set isolation rule used everywhere else, with the one held exercise (Side Plank) timed at the generator's own 20–30s fallback.
- Decision — which exercise represents each pattern (Hanging Knee Raise, Pallof Press, Side Plank, Cable Woodchop) is a plain pick, not derived from any rule — flagged to Maeve in the review note as swappable.
- Decision — both are their own single-session `PresetProgramme` (`packages/domain/src/data/built-in-workouts.ts`), not tied to any rotation, so they reuse every existing Strength screen, set-logging and persistence path unchanged.
- Revisit if: Maeve wants more standalone workouts of this second kind (a specific muscle group or pattern) — a small, reusable "pick one isolation exercise per pattern" helper would be worth factoring out at that point rather than copy-pasting Core Blast's approach a third time.

### D-035 · The Workouts tab's tiles are categories, not a flat list; cards show an estimate, not a measurement (2026-12-22, Maeve, S-023)
- Context: Maeve asked for the Workouts tab's list to become category tiles ("Lower body, upper body, core, full body"), with each category opening cards that show duration, exercise count, equipment needed, and an intensity rating (1–3 stars, beginner to advanced).
- Decision — categories are a plain config (`apps/web/lib/workout-categories.ts`): a name plus a list of workout ids. Lower Body and Upper Body start empty — nothing in the library is a lower- or upper-body-only built-in workout yet — rather than inventing new ones to fill them; Full Body holds Preset Programme 1's three sessions, the standalone Full Body workout and Circuit (all full-body sessions); Core holds Core Blast.
- Decision — intensity is the hardest exercise's `skillLevel` already in the exercise library (beginner/intermediate/advanced → 1/2/3 stars) — a read of data the app already has, not a new rating system to maintain.
- Decision — duration is a placeholder estimate (3 minutes per working set) since no session in the app has a measured or prescribed duration figure to show instead — flagged to Maeve in the review note as a guess, not a measured number, so it's clear it isn't a new product rule about how long a set "should" take.
- Decision — fixed a bug found while building this: finishing a standalone workout (one opened from this tab) and tapping "Done" could silently advance the store to the *next* session in whatever programme it belonged to, as if it were part of a rotation — carrying the standalone (no-day) display forward onto a workout you never actually chose, and risking it being saved under the wrong one. Standalone workouts don't auto-advance now; finishing one just offers the same one again, matching how a normal session behaves when no set was logged.
- Revisit if: Maeve sends real lower-/upper-body workouts to add, or a measured/prescribed duration becomes available for strength sessions (at which point the placeholder estimate should be dropped in favour of it).

### D-036 · Filling Lower Body, Upper Body and Core with eight more library workouts; a better duration estimate; "Glutes and legs" stays Full Body (2026-12-22, coordinator relaying Maeve, S-023)
- Context: asked to not leave Lower Body and Upper Body empty — add two or three workouts each from the library, and one or two more for Core, across different star levels and equipment, with a short and a low-equipment one where the library allows; also to check whether "Glutes and legs" belongs in Lower Body, and to base the duration estimate on each exercise's own sets/reps/rest instead of a flat 3 minutes a set.
- Decision — generalised Core Blast's own build logic into one shared helper (`buildStandaloneWorkout` in `built-in-workouts.ts`) that all eight new workouts and Core Blast itself now use: a plain exercise-id list in, the same §6.3 rules out (8–12 reps / 3 sets for a standard slot, 2 sets for a short beginner-pitched workout, 20–30s if the exercise is timed instead of rep-based) — so adding a ninth is now a five-line addition, not a new piece of logic.
- Decision — new workouts: **Lower Body** — Bodyweight Legs (★, bodyweight only, short), Squat and Hinge (★★, barbell/machine), Advanced Legs (★★★, reaches Front Squat, the library's only advanced-level leg exercise). **Upper Body** — Bodyweight Upper Body (★, bodyweight + a pull-up bar — there's no bodyweight compound pull in the library, so a bar is the least equipment one can need), Push and Pull (★★, dumbbells/bench), Advanced Pull (★★★, Pull-Up/Chin-Up). **Core** — Bodyweight Core (★, bodyweight only, short), Core and Carry (★★, dumbbells/machine/pull-up bar). Which specific exercises represent each slot is a plain pick (same judgement-call status as Core Blast's own exercises), not derived from any rule.
- Decision — Core has no ★★★ workout: the exercise library has no advanced-level core exercise at all, so this is an honest ceiling, not an oversight — flagged in the review note rather than forced.
- Decision — checked "Glutes and legs" (Preset Programme 1, Friday) against a possible move to Lower Body: of its 8 exercises only 2 (Hip Thrust Machine, Leg Press) are lower-body; the other 6 are pull-up work, an incline press, a row, lateral raises and a loaded carry. It stays under Full Body — it's a genuinely full-body session, same as "Squat and push" and "Deadlift and shoulders", despite its name describing only its squat-pattern variation for the week (preset-programme-1.ts's own doc comment: every session is full-body, pull-up work first).
- Decision — duration is now estimated per exercise from the engine's own `recommendedRestSeconds(exerciseClass)` (§6.3: 2–3 min compound, 60–90s isolation) plus each slot's own sets and reps/seconds, rather than a flat 3 minutes a set — rest only between sets (a 3-set exercise rests twice, not three times), so the estimate doesn't pad in a rest after the last set of the whole workout. It still assumes a plain 3-seconds-per-rep tempo to turn a rep range into work time — the one number the engine doesn't already supply — flagged as an estimate, not a measurement, same as before.
- Decision — fixed a bug `/code-review` caught while building this: toggling "Light day" on a standalone workout (opened from this tab) was writing to the same device-wide remembered choice (`light-day-preference.ts`) that a *real* rotation session reads on its own next visit — so trying a standalone workout with light day on could silently light-day a real, prescribed session later, which runs against §3.3 (never change a prescribed load automatically). Fixed: that remembered choice is only written when you're not in a standalone workout; toggling light day for a standalone workout still works for that workout itself, it just isn't remembered afterwards.
- Revisit if: Maeve wants different specific exercises in any of the eight additions, wants a true ★★★ core option once the library ever gains an advanced-level core exercise, or sends a real design for the placeholder image areas added to each category tile.
