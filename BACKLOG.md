# Backlog

> The **only** progress tracker. Maintained by the agent and reconciled against git and PR state at the start of every `/next-slice` run. Direction and priority come from `ROADMAP.md`.
>
> One slice = one vertical capability = one PR.
> Statuses: `todo` · `in-progress` · `in-review (PR #n)` · `done (PR #n)` · `blocked` · `needs-decision`

## Item format
```
### S-NNN · <capability, in product language> — status: <status>
- Epic: R-xx · Spec: §x.y
- Screens: <screens and states touched, or "none">
- Design-first: yes/no
- Depends on: <S-NNN ✅/⏳, or "nothing">
- Done when: <one or two observable outcomes>
```

### S-007 · History screen — status: done (PR #32)
- Epic: R-01 (item 8, History half) · Spec: §5.8
- Screens: History
- Design-first: no (not on the design-first list). Working skeleton only, least effort of tonight's slices.
- Depends on: nothing
- Notes: possible overlap with Progress, left unresolved per Maeve (minimal effort for now). Data capture unaffected. Logging still records sessions, programmes, and exercises done, skipped and swapped. The Progress half of R-01 item 8 is unchanged. History previously only showed this tab's own just-finished sessions (lost on reload) — now reads back from the database too. Follow-up (PR #34, D-031, 2026-12-22, Maeve: "keep every workout's duration and sets. And weight, that's important"): a past session read back from the database now shows its duration, sets done and heaviest weight too — none of it was ever lost, it just wasn't read back for a workout outside this tab.
- Done when: a plain, working History screen lists past sessions. ✅ — review pack: reviews/history-screen/REVIEW.md

## Now (epic R-00 · Phase 0 — Clean-up)
_Breakdown approved 2026-10-18. Decisions D-002–D-006._

### S-001 · Exercise library in the new shape — status: done (PR #8)
- Epic: R-00 · Spec: §9.1, §10.2 (re-tag existing only)
- Screens: none
- Design-first: no
- Depends on: nothing
- Notes: schema change (escalate at plan). Keep the v1 seven groups alongside the new fields (D-002). New values flagged for review, with a one-page table in the review pack (D-005).
- Done when: all 33 existing exercises carry the §9.1 fields and pass validation; the existing app behaves as before.

### S-002 · Your weights move out of the library — status: done (PR #9)
- Epic: R-00 · Spec: §9.1 (`starting_weight` → user exercise state), §2, §10.1 (blank weights)
- Screens: Strength and Circuit workouts and the exercise page, in three states: weight set, no weight yet, bodyweight.
- Design-first: partly. Entering a blank weight is part of set logging, so it's a working skeleton only.
- Depends on: S-001
- Done when: sessions take your own weight, with a blank weight entered at first use; the library holds no weights.

_Re-planned 2026-10-21 (Maeve): Preset Programme 1 comes forward from Phase 1 and replaces the old 26-exercise Strength session (D-010). The old S-003 "Correct rep, set and rest defaults" is dropped: presets carry their own numbers, and the §6.3 goal defaults move to Phase 2's programme generator. Rest is shown as information only._

### S-003 · New exercises for Preset Programme 1 — status: done (PR #10)
- Epic: R-00 (brought forward from R-01 item 1) · Spec: §10.1, §9.1, §10.2 (subset)
- Screens: Exercises list; exercise page in three new states: assisted (no assistance yet / saved), weighted and timed (Farmer Carry), per side (Cable Woodchop)
- Design-first: no
- Depends on: S-001 ✅
- Notes: 11 new exercises; Squats, Deadlifts and Flat DB Press renamed to Preset 1's names. Circuit and the classic Strength session keep the original 33 exercises. No schema change.
- Done when: every Preset 1 exercise is in the library with a swap group, and the assisted ones record assistance.

### S-004 · Preset Programme 1 replaces today's Strength session — status: done (PR #12)
- Epic: R-00 (brought forward from R-01 item 2) · Spec: §10.1, §9.3
- Screens: Strength overview and set list for Monday, Wednesday and Friday; supersets; assisted and timed sets
- Design-first: partly (set logging stays a working skeleton)
- Depends on: S-003 ✅
- Notes: rep ranges and supersets as in §10.1. Every weight starts blank (D-003 kept for Preset 1). Today shows the next session due in the Mon → Wed → Fri rotation, with no rest-day note (D-011); you can pick any of the three. Rest is shown as information only. Reps before weight everywhere, Circuit included (D-009). Set rows must take a weight (or assistance) on timed loaded exercises: Farmer Carry and Assisted Dead Hang; today a timed exercise never shows a weight box.
- Done when: Strength shows Preset 1's session for the day, exactly as §10.1, and nothing else.

### S-005 · Progression becomes a nudge — status: done (PR #13)
- Epic: R-00 · Spec: §7.4, §6.5, §3.3
- Screens: Strength summary and Progress, in two states: ready to go up, not yet ready (placeholder text)
- Design-first: yes. The real nudge screen comes in Phase 1, so this slice uses plain text only.
- Depends on: S-004
- Notes: Preset 1 uses double progression: top of the range on every set, then you're offered a weight increase (or less assistance). The trigger uses reps only until set feedback is logged (D-006). Circuit keeps percentage progression. The old engines round weights to 0.5 kg; anything that stays must use the 0.25 kg step (D-007). Choosing which increment options become the nudge chips is a design question. Assisted exercises progress downwards: the engine must read the load direction, so a nudge offers less assistance, never more.
- Done when: no strength screen suggests a weight automatically; the engine reports readiness and increment options.

### S-006 · kg or lb, chosen in Settings — status: done (PR #14)
- Epic: R-00 (requested by Maeve, 2026-10-18; not in the spec)
- Spec: none yet; extends D-007
- Screens: Settings (unit choice); every weight label and box shows the chosen unit
- Design-first: no
- Depends on: S-002 ✅
- Notes: one unit everywhere, not per exercise. Store kg; convert for display and entry, so nothing saved changes. lb moves in 0.5 lb steps, with jumps such as +0.5 / +1 / +2.5 / +5 lb (confirmed by Maeve).
- Done when: switching to lb shows and accepts every weight in lb, and switching back shows the same kg values as before.

## Now (epic R-01 · Phase 1 — Scoped programme generator)
_Spec §12 Phase 1 item 12, §14 decision 8. Breakdown approved 2026-10-26; answers in D-016. Engine-only slices (S-008 to S-011) can start now; the review screens (S-013, S-014) wait until logging (R-01 item 3) is in._

### S-008 · Your training needs (profile) — status: done (PR #16)
- Epic: R-01 (items 11–12) · Spec: §6.1, §5.14, §5.1
- Screens: a needs form: goal, emphasis, experience, days per week and preferred days, session length, equipment, limitations, avoids. Saved and editable.
- Design-first: yes (onboarding). Working skeleton only.
- Depends on: nothing
- Notes: **schema change** (a needs-profile table). The AI chat (item 11) fills in the same profile later. The AI only collects and structures; it never generates (§4.1).
- Done when: you can enter, save, reload and edit your needs profile.

### S-009 · Library additions for the generator — status: done (PR #19)
- Epic: R-01 (item 1, part) · Spec: §10.2, §9.1, §6.6
- Screens: Exercises list
- Design-first: no
- Depends on: nothing
- Notes: dumbbell, bodyweight and bar-friendly exercises so every pattern has options: goblet squat, DB Romanian deadlift, glute bridge (+ single-leg), reverse lunge, step-up, dead bug, side plank, push-up progression, pull-up, chin-up, negative and band-assisted pull-up, and so on. Light alternatives wherever one exists. Classic Circuit and Strength stay on their own lists (D-012). Data only, no schema change.
- Done when: a dumbbells-only or knee-limited profile has an option for every pattern the library can reasonably cover.

### S-010 · Programme model and the rule checker — status: done (PR #22)
- Epic: R-01 (item 12) · Spec: §9.3, §6.4
- Screens: none
- Design-first: no
- Depends on: nothing
- Notes: one shape for preset and generated programmes (sessions → slots, source, goal, explanations). An automatic checker for every §6.4 hard rule; a weekly pattern that's impossible for your equipment or limitations counts as an explained gap (D-016).
- Done when: Preset Programme 1 is expressed in the shared shape and passes the checker.

### S-011 · The generator — status: done (PR #24; #23 merged into an orphaned branch, carried into main by #24 instead)
- Epic: R-01 (item 12) · Spec: §6.1–§6.6, §4.1, §9.3
- Screens: none
- Design-first: no
- Depends on: S-008 ✅, S-009 ✅, S-010 ✅ (PR #22, merged)
- Notes: profile → programme. Full body, 2–4 days; strength, hypertrophy or general fitness plus emphasis; existing library only; limitations, avoids and equipment respected; plain-language explanations for every choice; choices per D-016. Required tests: the same profile gives the same programme; the rule checker passes across a spread of profiles (2 or 4 days, dumbbells only, knee limitation, beginner, advanced); Maeve's profile is compared side by side with Preset 1.
- Notes (S-009 review): count only compound exercises when checking pattern coverage (dead hang and scapular pull-up are filed under vertical pull but don't cover it).
- Notes (review): "general fitness" has no §6.3 row of its own — treated as hypertrophy's rep range and double progression, the closest existing row (D-024). No splits yet even at 4 days/week: needs-profile.ts's Phase 1 scope is full body only, and collects no split preference to generate one from.
- Done when: the required tests pass, and Maeve's generated programme reads as sensible next to Preset 1.

### S-012 · Your programme: one at a time — status: done (PR #24)
- Epic: R-01 (item 12) · Spec: §9.3, §5.4
- Screens: Strength overview (shows your programme's name)
- Design-first: no
- Depends on: S-010 ✅ (PR #22, merged), S-011 (PR #23, merged into an orphaned branch — carried into main by this PR instead, see S-011's note)
- Notes: **schema change** (your programme, stored — approved by Maeve 2026-12-19). You always have exactly one programme, Preset 1 by default; accepting a generated one replaces it (D-019). Replaced versions are kept for history and progress but can't be switched back to from a list. Edits are limited to regenerate and swap-a-slot (not built yet — no screen calls `acceptProgramme` until S-013). Strength runs your programme with the same next-due rotation (D-011).
- Notes (review): the session picker's grid now sizes to the active programme's session count (2–4) instead of a fixed 3. Its button labels used to collide for non-weekday session names (e.g. "Day 1"/"Day 2" both showed "Day"); per Maeve's feedback (2026-12-21), it now shows the full label at a smaller size instead of truncating to 3 letters.
- Done when: accepting a new programme changes what Strength offers; what you've already logged is untouched; Preset 1 still works exactly as before.

### S-013 · Review your generated programme — status: done (PR #26)
- Epic: R-01 (item 12) · Spec: §12 Phase 1 item 12 (review step), §9.3
- Screens: review screen: sessions, slots, explanations; accept / regenerate
- Design-first: yes. Working skeleton only, then stop for Maeve's design.
- Depends on: S-011 ✅ (PR #23, merged), S-012 (PR #24), and logging (R-01 item 3)
- Notes (review, D-026): "Regenerate" re-runs the deterministic generator, so it gives back the same programme unless your training needs changed — flagged as a question for Maeve, since a real "give me a different one" needs the generator to have some source of variation, which it doesn't yet.
- Done when: you can generate from your profile, read every explanation, regenerate, and accept it as your programme (replacing the current one, D-019).

### S-014 · Swap a slot before accepting — status: done (PR #27)
- Epic: R-01 (item 12) · Spec: §12 Phase 1 item 12, §9.2, §6.4
- Screens: the review screen (skeleton)
- Design-first: yes
- Depends on: S-013
- Notes: candidates from the same swap group and pattern, filtered by equipment, limitations and avoids, then re-checked against the hard rules, with the explanation updated.
- Notes (2026-12-21): built on `feature/swap-before-accepting`, off `feature/review-programme` (stacks on #26 the same way #26 stacks on #24). A new domain module (`programme-swap.ts`) finds candidates and swaps a slot; accepting sends your swaps as an intent and the server re-validates and applies them, never trusting the client's programme (CLAUDE.md rule 2). Review pack in `reviews/swap-before-accepting/`.
- Done when: any slot can be swapped for a valid alternative, and the programme still passes the checker.

## Now (epic R-01 · Phase 1 — Conversation and check-ins)
_Spec §5.1, §5.2, §6.6, §12 Phase 1 items 9, 10 and 13; decision 9 (D-018). Breakdown approved 2026-10-28. Order: S-008 first, then S-015 → S-016 → S-017 → S-018, interleaved with the engine-only generator slices. S-019 proceeded barebones per Maeve's go-ahead (2026-12-21), ahead of the set-logging design._

### S-015 · Getting to know you: the setup conversation (new users) — status: done (PR #17)
- Epic: R-01 (item 9) · Spec: §5.1, §6.1
- Screens: Home: a scripted conversation, one question at a time, with skip and resume
- Design-first: yes (Home, onboarding). Working skeleton only.
- Depends on: S-008
- Notes: fills in the same needs profile as the Settings form. Scripted first; the AI chat (item 11) comes later. Ends on "Saved. Your programme comes next" until the generator review (S-013) exists, then goes on to generate → review → accept.
- Done when: a new user can answer every needs question on Home, one at a time, and their profile is saved; skipping and coming back resumes where they left off.

### S-016 · How are you today? The check-in (returning users) — status: done (PR #18)
- Epic: R-01 (items 10, 13) · Spec: §5.2, §6.6, §9.4
- Screens: Home: a check-in conversation, one question at a time (sleep, energy, soreness, pain and where)
- Design-first: yes (Home). Working skeleton only.
- Depends on: S-015
- Notes: **schema change** (check-in answers saved with the day's workout, §9.4). Optional: one tap each, and skippable.
- Done when: a returning user is checked in on Home, and the answers are saved with that day's workout.

### S-017 · Light day — status: done (PR #25)
- Epic: R-01 (item 5) · Spec: §6.6, §9.4
- Screens: Strength overview (a light-day switch), skeleton
- Design-first: partly (set logging stays a skeleton)
- Depends on: nothing
- Notes: **schema change** (a light-day flag on the workout). Each exercise becomes its light alternative, or keeps the same exercise with one fewer set (D-016). Light days never trigger "ready to go up".
- Notes (S-009): look light alternatives up in the whole library (EXERCISES); they can point beyond the classic 33.
- Notes (2026-12-21): built on `feature/light-day` (off `origin/main`, not stacked), visual review pack in `reviews/light-day/`. Per Maeve's feedback, the switch now remembers your last choice between sessions (D-027) instead of always starting off — stored per-device in localStorage, no schema change. Waiting on Maeve to say go-ahead to open the PR.
- Done when: any Strength session can be switched to a light day before starting, and a light day never shows "ready to go up".

### S-018 · Adapting from your check-in — status: done (PR #31)
- Epic: R-01 (item 13) · Spec: §6.6, §4.1, §3.3
- Screens: Strength overview (skeleton) — the Home check-in itself is unchanged (S-016)
- Design-first: no (Strength overview isn't on the design-first list; built as a working skeleton, proposed not designed)
- Depends on: S-016 ✅, S-017 ✅
- Notes: poor answers mean the app *offers* a light day. Pain in a region means exercises that stress it are swapped before you start, with the reason given — light day is applied first, then the pain swap, so lightening a day can never reintroduce a reported pain region unexplained. Pain reported repeatedly means the app suggests seeing a professional; it never diagnoses. Today's session only: your programme never changes without you (D-019).
- Done when: a poor check-in offers a light day, and reporting knee pain swaps knee-stressing exercises in today's session, explained. ✅ — review pack: reviews/adapt-from-checkin/REVIEW.md

### S-019 · Two hard sessions in a row — status: done (PR #28)
- Epic: R-01 (item 13) · Spec: §6.6, §7.3
- Screens: Strength summary and the next session (skeleton)
- Design-first: yes (set logging)
- Depends on: set logging with Easy…Failed feedback (R-01 item 3, waiting on Maeve's design)
- Notes: if an exercise is "Too hard" or "Failed" in two consecutive sessions, the app suggests hold, reduce or swap, and you choose.
- Notes (2026-12-21, D-029): built barebones per Maeve's go-ahead, since real set-level feedback still has no schema or design. Feedback is one tap per exercise per session (not per set), kept device-local in localStorage (same pattern as light day, D-027) rather than a schema change. On `feature/two-hard-sessions`, off `origin/main`.
- Notes (code review): a session's feedback is now also remembered for the length of that session (sessionStorage), so following the readiness link to an exercise page and back doesn't re-show the picker and risk double-logging.
- Done when: two hard sessions running on an exercise bring up the three choices, and nothing changes until you pick one.

### S-020 · Home shows your real programme — status: done (PR #35, merged)
- Epic: R-01 (item 10) · Spec: §5.2
- Screens: Home — the programme card, and a new starting screen for someone with no training needs saved yet
- Design-first: yes (Home, onboarding). Working skeleton only, built to the structure of Maeve's screenshot (2026-12-22) in the app's own styling, not her screenshot's visual design.
- Depends on: S-011 ✅, S-012 ✅, S-013 ✅
- Notes: the programme card read from an unrelated, unused seeded programme ("8 Week Strength") instead of your actual active programme (Preset 1, or an accepted generated one) — now reads the same data Strength itself runs on (`loadActiveProgramme`/`loadNextStrengthSessionId`). The new starting screen offers the three goals the generator actually supports (Strength, Build muscle, General fitness) plus Circuits; Circuits needs no setup and goes straight to the Circuit workout, since the generator doesn't produce one. Days a week offers 2–4 only (no 5: full body only, no split logic yet in Phase 1). The screenshot's free-text box was left out of this slice — picked up by S-021. Picking a goal and days a week isn't enough on its own to generate a programme, so "Build my programme" pre-fills those two answers into the existing one-question-at-a-time setup and carries on from there, with a line on screen saying a few more questions follow.
- Notes: the Programmes tab still shows the same old placeholder plan — untouched here, out of scope for this slice (see Discovered).
- Done when: Home's programme card always matches what Strength actually runs; a brand-new user sees a goal/days starting screen instead of being dropped straight into the full question-by-question setup.

### S-021 · The setup chat: "Or say it your way" — status: done (PR #36, merged)
- Epic: R-01 (item 11, scoped down) · Spec: §5.14 Phase 1, §6.1
- Screens: Start screen (free-text box + "here's what we caught" confirmation), feeding into the existing setup conversation (S-015)
- Design-first: yes (onboarding). Working skeleton, restyled to match the *visual look* of Maeve's screenshot (dark sky hero with a line figure, dark filled pills, dark text box, full-width orange button), scoped to this one screen only — the choices themselves keep the app's own programme names, per Maeve's "plug in the names of our programs" note, not the screenshot's own wording.
- Depends on: S-020 (the Start screen this builds on)
- Notes (2026-12-22): per Maeve's choice, this reads free text with our own code (a new `parseFreeTextSetup` in `packages/domain`), not an outside AI model — no account, no running cost. It picks out goal/emphasis, days a week, session length, equipment, limitations (plus your own words, kept verbatim) and exercises to avoid (matched against the library; unmatched mentions are kept as a note, never dropped). It deliberately never guesses training duration, kind of training or technique confidence — those always get asked directly. Whatever it reads is shown back to you before anything is saved, then fed into the existing question-by-question setup starting from the first question — any already-understood answer shows pre-filled there for you to confirm or change, so nothing is assumed silently. The reader is a separate, pure function, so a real AI model could replace just that piece later without touching the chat itself.
- Notes: the goal chips are Get stronger / Build muscle / General fitness / Circuits (S-020's own names, restored after an initial pass used the screenshot's own wording by mistake), days capped at 2–4. A back link ("← New programme") shows only when reached via "Build a new programme" on Home, since a brand-new user has nothing to go back to.
- Notes: 5 days a week isn't offered — the book supports higher frequencies with a split (upper/lower), which the generator doesn't build yet (that's R-02). Flagged for Maeve in the review note rather than decided unilaterally.
- Notes: the dark restyle covers only this screen; the existing question-by-question conversation it leads into (S-015) keeps its current plain look — flagged in the review note as a bigger, separate job if Maeve wants it carried through.
- Done when: typing free text on the Start screen shows what was understood, and continuing lands you in the existing setup conversation with those answers pre-filled, never saved without your confirmation.
- Fix (2026-12-22, reported via "it keeps getting stuck"): "Build a new programme" (once you already have one) never actually handed off to the setup questions — the route always showed the Start screen, ignoring the draft it had just created, so the button stayed stuck on "Starting…" forever. Fixed by having that route check for the draft itself (D-033). Also fixed the free-text reader not recognising ordinary phrasing like "I want to work my whole body, suggest something for me" (now read as general fitness, shown for confirmation), and added a safety-net on the Start screen's button so it can't get stuck indefinitely if a page ever fails to load for any other reason.
- Fix (2026-12-22, PR #38): the setup conversation's "Saved" screen could open scrolled down with nothing visible (button included) if you'd scrolled down to read a long summary first — every question (and Save) now scrolls to the top on its way in. Also fixed "Sounds like you're beginner." to read naturally for all three experience levels ("a beginner" / "at an intermediate level" / "advanced"). Pulled out of the parked S-022 branch below, since neither is a styling change.

### S-022 · Restyle the follow-up questions to match the Start screen — status: parked (built, Maeve: "styling later")
- Epic: R-01 (item 11, follow-on) · Spec: §5.14 Phase 1
- Screens: the whole setup conversation (S-015) — every question type, plus its summary and "Saved" screens
- Design-first: yes (onboarding). Finishes the dark restyle S-021 started: the Start screen's dark navy/pill/gradient-button look carried through all ~14 question screens, the summary, and the "Saved" screen.
- Depends on: S-021 (the Start screen this matches)
- Notes (2026-12-22): built and screenshotted on `feature/conversation-dark-theme`, visual only — no question, order, validation or saved data changed. Two real (non-styling) bugs found while reviewing its screenshots were pulled onto their own branch and shipped separately (PR #38, see the S-021 fix note above) rather than held up with the restyle. Maeve asked to style this later rather than ship the restyle now ("That's ok we're going to style this later") — branch kept, not merged, parked until then.
- Done when: Maeve's ready for the restyle; then open and merge its own PR from this branch (rebased onto main first, since #38 has since landed separately).

### S-024 · Your fitness profile, separate from building a programme — status: in-review (branch `feature/fitness-profile-setup-split`, not yet PR'd)
- Epic: R-01 · Spec: §5.14, §6
- Screens: onboarding's setup conversation (reordered, now in two parts); Settings → "Your fitness profile" (replaces "Your training needs", same chat, profile questions only); "Build a new programme" (now opens straight on the goal question when you already have a profile, no Start-screen form step first)
- Design-first: yes (onboarding, and Settings' profile screen) — screenshots to follow before the PR
- Depends on: S-015 (the setup conversation this reorganises), S-021 (free-text reading, untouched)
- Notes (2026-12-22, Maeve: "this multi step questions" is really two different things — a profile and a programme): the long-lived questions (experience, equipment, limitations, exercises to avoid/favourite) are now asked once, as "your fitness profile" — stored, and edited later from Settings. The questions that change every time (goal, extra focus, days, session length) are "building a programme." Both still run through the same one-question-at-a-time chat (back/skip/change, same as before) — reusing a saved profile just means a shorter run through it, not a different kind of screen. A short banner marks the moment the profile ends and the programme begins, shown once per run.
- Notes: a profile is still saved as one row; building a programme just carries forward whatever it didn't ask this time, read fresh from your current saved profile rather than from however old the page happened to be. That guards against a Settings edit made in between being silently undone by a paused "build a new programme" run. (The equipment/days/session-length rework below needed no schema change of its own; name/age/gender/pregnancy did — see further down. An earlier version of this note wrongly said "no database change" for the whole slice; corrected 2026-12-23 in the coordinator's second review round.)
- Notes (2026-12-23, coordinator relaying Maeve's red post-its and the coordinator's own pick, built overnight): the three deferred items below are now done too.
  - **Equipment "where do you train?"**: one new question ahead of the old checklist — "At home" or "Gym." Gym means a fully-equipped commercial gym, so nothing further is asked; At home shows a short real checklist (squat rack, barbell, dumbbells, kettlebell, bench, pull-up bar, bands — barbell added separately from squat rack, `/code-review`, below). Bodyweight is never a tick — it's always included, since it's always available. No new database field: the existing `equipment` list is still what's saved, just entered through two screens instead of one; an existing saved profile maps straight to the closest choice (cable/machine present → Gym) without losing anything, including on the one `/code-review` fix.
  - **Combined days question**: "Which days will you train?" replaces the old two-question "how many days a week" then "which days" — ticking specific weekdays sets the count too; with none ticked, you can still just say how many for "any days," same meaning as before. `preferredDays` and `daysPerWeek` are still two separate saved fields, just answered together.
  - **"Recommend one for me" (session length)**: a new button beside the five existing lengths. Derived from the engine, not a new rule: runs the generator on your answers so far (everything it needs is already asked by this point) and picks the shortest offered length that covers your longest planned session in full, using the same per-exercise rest-time estimate the Workouts tab's own cards use (moved into `packages/domain` so both share one estimate, not two that could drift). Falls back to the longest length if nothing fits. Shows the number with a one-line reason; any of the five buttons still overrides it. Skipped while pregnant or post-natal, same as the review screen (`/code-review` catch, below) — it's still "generate a programme and look at it," just for a number.
  - `/code-review` (high) on this round caught and fixed: (1) important — the Home equipment checklist bundled "barbell" only inside "Squat rack," so reopening a saved profile with a bare barbell and no rack (correctly unticked) and tapping Done would silently drop it; added a separate "Barbell" tick. (2) important — "Recommend one for me" ran the generator with no pregnancy check, unlike every other generator call this slice already gated; now shares the same check. (3) nit — the combined days question let you tick more than the engine's 4-day maximum before catching it on submit; a 5th tick is now disabled outright.
  - Caught only by actually running the app, not by `pnpm test`/`pnpm typecheck` (both stayed green): exporting that pregnancy check as a plain function from a `"use server"` file broke the whole app at build time ("Server Actions must be async functions") — Next.js requires every export of a `"use server"` file to be async, Vitest/jsdom never load that file through webpack so never hit it. Fixed by moving the check into its own plain module (`apps/web/lib/pregnancy.ts`) that both `programme-review.ts` and `needs-conversation.ts` import, rather than exporting it from either. Worth remembering for any future small helper that's tempting to export alongside a Server Action: it can't be, even if it's a one-liner.
- Notes (2026-12-23, coordinator relaying Maeve, built overnight after her "carry on with all"): training kind split into Classes/Cardio (no separate Machines option, descriptive only — no cardio programming, per spec §13) plus a "haven't started yet" training-duration option; name/age/gender added as three more optional fitness-profile questions; a pregnancy/post-natal question, recorded but never acted on — the review screen's generate/swap/accept all refuse with advice to see a doctor or a qualified pre/post-natal trainer while it's set, and lift again the moment it's changed back (an existing active programme is left alone). Needed one small, additive, nullable schema change (name/age/gender/pregnancyStatus on `needs_profiles`) — coordinator's own call, kept in its own commit so it's easy to drop; not yet Maeve's OK, nothing merges until she's seen the screenshots.
- Notes (2026-12-23): Hourglass and Inverted triangle added as two more focus options. Investigated first, per the coordinator's "tell me before going further": the existing "emphasis" mechanism (glutes/core/pull-up) only ever adds one extra accessory exercise, can't touch the three required compound slots, and is silently skipped if the library has nothing eligible — so a bigger, real-volume version was out of scope for one night (see Discovered). What shipped instead: within the slots a session already has, the generator now prefers an exercise that trains the focus areas when more than one is equally valid for that slot — e.g., Hourglass can turn a Back Squat into Sumo Squats, and repoints both accessory slots at glute/shoulder/upper-back work (hip thrusts, lateral/front raises, face pulls), rotating across the week so every area gets covered, not just one. Inverted triangle does the same for shoulder/chest/upper-back work (lateral raises, bench flyes, face pulls). Total sets per session never changes; every existing rule (equipment, limitations, avoids, variety, push/pull balance) still wins if it conflicts, and the existing Glutes/Core/Pull-up options are untouched. A new test proves a Hourglass or Inverted-triangle week has measurably more sets for its target muscles than the same profile with no focus. If the library can't support it for someone's equipment, the programme's own explanations say so, the same "explained gap" pattern used everywhere else.
- Notes (2026-12-22, after the first screenshots, three rounds of coordinator feedback against Maeve's "treat it as though it's a chat" ask): (1) every answered question now stays visible above the current one as the chat goes on, not just listed at the very end — each with its own Change; (2) the summary-table styling became conversational turns (question text above, answer below, newest at the bottom), via a shared `questionText()` helper used by both the live question and every earlier turn; (3) every question also carries the same free-text box as the old Start screen ("Or say it your way"), read by the same deterministic parser — one typed message can answer several questions at once and the chat jumps straight to the next one it still can't answer, restricted to only the questions this run actually asks (so a profile-only edit can't pick up a programme-only word like a day count); (4) Settings' "Your fitness profile" now opens straight on your saved answers, each with its own Change, instead of stepping through 9 questions again; (5) "Build a new programme" no longer seeds goal/days/session from your old programme, so nothing shows as already chosen before you've answered.
- Known gap, flagged not fixed (`/code-review`, pre-existing, more reachable now): saving any fitness-profile edit — including the new lightweight Settings save — still unconditionally clears a shared "paused build a new programme" draft, even an unrelated one left paused elsewhere. Needs its own, larger fix (scoping/tagging drafts by run); not done in this slice.
- Notes (2026-12-23, coordinator's second review round, four corrections before Maeve looks): (1) the session-length recommendation's 14-minute example was mathematically right for what it modelled but missed the time it takes to move between exercises (walking over, loading plates) — now adds a flat allowance for that, scoped to the recommendation only so the Workouts tab's own numbers (same underlying estimate) don't change; the review's first-pass example now reads ~24 minutes. (2) The review's own Hourglass/Inverted-triangle set counts were wrong (used an inconsistent counting rule) — recounted with one explicit rule and corrected: baseline 18 sets (not 15), Hourglass 30 (not 39), Inverted triangle 30 (not 36); also found and documented, not fixed, a real pre-existing inconsistency this recount surfaced — any emphasis (old or new) can add a sixth slot to a session on some days but not others, so "total sets unchanged" was also wrong (see Discovered). (3) The pregnancy-blocked review screen said "Change your answer here" with nothing to tap — now links straight to the fitness-profile question; the screen's stale "Generated from your training needs" subtitle (old name, and shown even when nothing was generated) is fixed too, along with three other leftover "training needs" error strings. (4) The whole screenshot pack is retaken against the current build (not just the days/session-length screens) since the previous pack predated name/age/gender/pregnancy entirely; "no database change" is corrected to name the four new fields. `/code-review` on this round's fixes caught two more: the equipment checklist's fix for "barbell with no rack" had the same bug in the other direction (a rack with no separate barbell on file could silently drop on Done) — fixed with its own matching rule; and the new transition-time allowance counted one gap too many (N exercises have N-1 gaps, not N) — fixed.
- Done when: a new user answers their fitness profile once as part of onboarding; "Build a new programme" afterwards goes straight to the goal question, reusing that profile; Settings' "Your fitness profile" lets you review or change it without touching your current programme.

### S-023 · A Workouts tab — status: merged (PR #39)
- Epic: Figma red post-it, node 18:11 ("Add a new tab called 'Workouts' where we show individual workouts available on the app"), extended live in review by Maeve: "There should be a full body in there too... Core blast etc", "workouts shouldn't be attached to days", and "let's create these as tiles which are categories — Lower body, upper body, core, full body... On click of a tile I see a number of cards... how long it takes approx, how many exercises, equipment needed, intensity rate (one star to three stars)."
- Screens: a 5th bottom nav tab ("Workouts") showing four category tiles (Lower Body, Upper Body, Core, Full Body), each opening a list of that category's workout cards (duration, exercise count, equipment, intensity stars). Tapping a card opens the existing Strength screen (standalone mode) or Circuit screen — no new workout screen.
- Design-first: no mockup given beyond Maeve's own description of the card's fields — built as plain tiles and cards, labelled "proposed, not designed" in the review note only (not on screen, per Maeve/coordinator feedback).
- Notes: categories are a plain config (`apps/web/lib/workout-categories.ts`, a name plus a list of workout ids). Every category now has real workouts: Full Body holds Preset Programme 1's three named sessions, the standalone Full Body workout, and Circuit; Core holds Core Blast plus two more; Lower Body and Upper Body hold three each — all built from the exercise library by the real engine (`packages/domain/src/data/built-in-workouts.ts`), via a shared builder so each is a short, consistent addition: Full Body (the programme generator, S-011, given a fixed generic profile), and the rest as a plain pick of library exercises per the same §6.3 rules (8–12 reps / 3 sets, 2 sets for a short beginner one, 20–30s if timed), spread across all three intensity levels and across bodyweight-only through full-gym equipment. Not whatever's in your active programme right now (Home and Strength already show that).
- Notes: checked "Glutes and legs" (Preset Programme 1, Friday) for whether it belongs in Lower Body instead — of its 8 exercises only 2 are lower-body (Hip Thrust Machine, Leg Press); the rest is pull-up work, a press, a row, lateral raises and a farmer's carry, so it's genuinely full-body and stays under Full Body.
- Notes: a workout's card shows an approximate duration — estimated from each exercise's own sets, reps/seconds and the engine's own recommended rest for a compound vs. isolation exercise (§6.3), not a flat per-set guess, though it still assumes a rough 3 seconds per rep (the one number the engine doesn't supply) — and an intensity rating (1–3 stars, from the hardest exercise's skill level already in the library; Core tops out at 2 stars since the library has no advanced-level core exercise). Both flagged in the review note as estimates, not new product rules.
- Notes: each category tile has a placeholder image area for Maeve's own illustrations, added later.
- Notes: a third `/code-review` pass (on this tile rework) caught that finishing a standalone workout and tapping "Done" could silently advance the shared store to the *next* session in whatever programme it belonged to, carrying the standalone (no-day) display onto a workout never actually chosen. Fixed: standalone workouts don't auto-advance; finishing one just offers the same one again.
- Notes: a fourth `/code-review` pass (on adding the eight new workouts) caught that toggling "Light day" on a standalone workout wrote to the same device-wide remembered choice a real rotation session reads next — so trying a standalone workout with light day on could silently light-day your next real, prescribed session. Fixed: that choice is now only remembered when you're not in a standalone workout.
- Notes: every row (and the opened workout's overview, active workout and History entry) leads with what it focuses on, never a weekday — a "standalone" flag on the Strength store drops the day and the day-picker everywhere a built-in workout is opened from this tab, while a session actually run as part of a programme's rotation still shows its day as before.
- Notes: starting a built-in session from here can't move your active programme's rotation: it's always saved against its own workout's programme id (Preset Programme 1's, or a standalone workout's own), which only matches your active programme if that's what you're actually on. Verified both by a test (`test/strength-flow.test.tsx`) and in the browser with a generated 4-day programme active — Strength's "next due" session was unchanged after opening, logging and finishing a built-in session from Workouts.
- Notes: Strength and this tab's built-in sessions share one in-memory store, so `/code-review` caught that tapping a different workout here while one was already mid-way-through elsewhere would silently reopen the old one. Fixed: it's still never interrupted once actually in progress (same rule as everywhere else in that store), but a session that's finished and just waiting for "Done" is now safely swapped away from, since nothing of its data is at risk.
- Notes: a second `/code-review` pass caught a follow-on to that fix — swapping away from a finished-but-not-dismissed session into a *different* built-in workout (a different one of Preset Programme 1's sessions, Full Body, or Core Blast) could briefly show or save against the wrong one, because the swap leaned on a separate effect that only ever runs once the store is already idle. Fixed by having the Workouts tab set the new workout's session directly, rather than relying on that other effect's timing.
- Depends on: none (reuses Strength/Circuit, and the generator from S-011, as they stand)
- Done when: Maeve's seen the screenshots and approved; then open and merge its PR.

## Discovered (untriaged)
- A real-volume version of Hourglass/Inverted triangle focus (2026-12-23, coordinator): the shipped version only biases which exercise fills an existing slot, never adds sets. A bigger version — genuinely more weekly volume for the focus muscles — needs a weekly-volume-per-muscle (or session-length) guardrail that doesn't exist anywhere in the engine today (`programme-checker.ts` has no such rule), so it's a real design piece, not a one-night add. Worth a proper look once Maeve's seen how far the lighter version already goes.
- Picking any emphasis (Glutes, Core, Pull-up, Hourglass or Inverted triangle) can add a sixth slot to a session beyond the usual five, but only on days where `pickForBucket` happens to find an eligible, non-conflicting exercise for the second accessory pattern — found while recounting Hourglass/Inverted-triangle's numbers for the coordinator's 2026-12-23 review. Doesn't break any hard rule (the checker still passes, same explained-gap count either way), but makes "how much extra you get from picking a focus" uneven across the week rather than a clean, predictable addition. Pre-existing (the original three emphasis options have always worked this way); Hourglass/Inverted triangle just inherited it. Worth making deterministic one way or the other in a future slice.
- The rule checker's "core" coverage gap fires at both session and weekly scope for the same reason (no compound core exercise exists yet) — S-013's review screen should group explained gaps by pattern before showing them, not list each scope's copy of the same gap (from S-010, see `programme-checker.ts`'s doc comment and D-023).
- Weight history has no pagination yet (from PR #6).
- Same-day ordering between a workout entry and a manual weight entry is a simple sort (from PR #6).
- CI uses GitHub actions (checkout, setup-node, pnpm) that run on retiring Node 20; bump to their next major versions.
- The screenshot script for review packs lives in the session scratchpad; consider adding a reusable one to the repo.
- §9.1 has no knee-flexion movement pattern, so Leg Curl is filed under hinge (S-003). Propose adding one to the spec.
- Assisted Pull-Up and Assisted Dead Hang are alone in their swap groups until the library expansion adds band-assisted and negative pull-ups (§10.2). Swap has nothing to offer them yet.
- The exercise page offers a weight box even for unloaded exercises (Plank, Captain's Chair Knee Raise).
- Programmes still shows the old seeded "8 Week Strength" (Mon/Wed) while Strength runs Preset 1. Home itself was fixed in S-020 (2026-12-22); the Programmes tab still needs the same treatment, and it's a bigger one — it's built entirely on the older multi-week `TrainingProgramme` model (resolveTodaysScheduledWorkout, weeks), not the rotation-based `PresetProgramme` model (S-010) that Strength and the generator actually use. There's no week concept to show for a rotation programme, so this isn't a drop-in fix.
- `pnpm test` empties the local database: packages/db's integration tests clear every table before each test (pre-existing). Point tests at their own database so your local data survives.
- Saved Strength sets record only the bottom of the rep range as their target; the full range lives in the programme. History and Progress may want the range later.
- The Strength summary's "progression recommendations" still come from the old engine; S-005 replaces them with the nudge.
- Phase 1's nudge at session start (chips to tap, "Not yet" snoozing, logged decisions) needs somewhere to store decisions (a schema change). Reading the last finished session back already exists (S-005).
- Circuit's percentage suggestions now land on 0.25 kg steps, which its tap stepper (2.5 / 0.5 kg taps) can't always reach. Revisit with the set-logging design.
- `server-only` (a tiny Next.js package) would guard server-side modules such as lib/settings.ts from ever being imported in the browser. Not added: it's a new dependency, so it needs your OK.
- "Today" (check-ins, the rotation's dates) comes from the clock of the computer running the app. That's right while it runs on Maeve's Mac; a hosted server would need the phone's date and time zone (S-016 review).
- Saving on the exercise page used to fail for an exercise never done in a workout (no database row yet). Fixed in S-003; first-use weight saves get the same fix.
- Light day (S-017): a few exercises list more than one light alternative (Back Squat, Deadlift, DB Bench Press, Overhead Press) — the first one listed isn't always the shape that fits the slot (reps vs. timed). Fixed in S-017 to check the whole ranked list, not just the first entry.

## Done
- PR #1 · Architecture proposal and Phase 1–2 domain engine (v1 rules)
- PR #2 · Database foundation (`feature/database-foundation`)
- PR #3 · Incremental workout persistence (`feature/workout-persistence`)
- PR #4 · Exercise capability foundation (`feature/exercise-capability`)
- PR #5 · Exercise capability UI (`feature/exercise-capability-ui`)
- PR #6 · Exercise weight history and independent weight tracking (`feature/weight-progression`)
- PR #7 · Agent workflow scaffolding, roadmap and CI (`chore/agent-workflow-scaffolding`)
- PR #8 · S-001 Exercise library in the new shape (`feature/library-v2`)
- PR #9 · S-002 Your weights move out of the library (`feature/user-weights`)
- PR #10 · S-003 New exercises for Preset Programme 1 (`feature/preset-library`)
- PR #11 · Park the History screen, data capture unchanged (`chore/park-history`) — relates to S-007
- PR #12 · S-004 Preset Programme 1 replaces today's Strength session (`feature/preset-programme`)
- PR #13 · S-005 Progression becomes a nudge (`feature/progression-nudge`)
- PR #14 · S-006 kg or lb in Settings (`feature/weight-units`)
- PR #15 · chore: Phase 1 plan — scoped generator, home conversation, check-ins (`chore/generator-in-mvp`)
- PR #16 · S-008 Your training needs profile (`feature/needs-profile`)
- PR #17 · S-015 Setup conversation on Home (`feature/setup-conversation`)
- PR #18 · S-016 Daily check-in on Home (`feature/check-in`)
- PR #19 · S-009 Library additions for the generator (`feature/library-expansion`)
- PR #31 · S-018 Adapting from your check-in (`feature/adapt-from-checkin`)
- PR #32 · S-007 History screen reads sessions back from the database (`feature/history-screen`)
- PR #34 · chore: keep workout duration, sets and weight in history (`chore/history-duration-sets`)
