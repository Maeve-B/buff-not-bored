# Your fitness profile, separate from building a programme (S-024)

## What was built

- The old setup conversation asked everything in one flat list — things about *you* (experience, equipment, injuries) mixed in with things about *this one programme* (goal, extra focus, days, session length). It's now two clearly separate groups, in the order: goal first, then your whole fitness profile, then the rest of the programme questions.
- **Your fitness profile** is a new screen in Settings (replacing "Your training needs") — same question-by-question style, but only your profile answers. Editing it never touches your current programme.
- **"Build a new programme"**, once you already have a profile, now opens straight on the goal question — no form screen first, and nothing pre-chosen. It reuses your saved profile and only asks what it genuinely doesn't know yet (normally nothing, since you've already answered it once).
- A short message marks the moment your profile ends and your programme questions begin, shown once per run.
- **It now actually reads as a chat, not a form with a summary table on top:**
  - Every question you've already answered stays visible above the one you're on, as its own turn — question above, your answer below it — the whole way through, not only at the very end. You can jump straight back to any earlier answer at any point and change it.
  - Every question now also carries a free-text box ("Or say it your way"), the same one the old Start screen had — read by the same plain-language parser, no outside AI. One typed message can answer several things at once; the chat applies whatever it understood and jumps straight to the next question it still can't answer. It's restricted to only the questions a given run actually asks — a quick Settings edit can't accidentally pick up an answer meant for building a programme.
  - **Your fitness profile** in Settings now opens straight on your saved answers, each with its own "Change" — not a step-by-step walk through all 9 questions again.
- Nothing is lost if you edit your profile in Settings while a "build a new programme" run is sitting paused elsewhere — whichever is more current always wins for anything that run isn't actively asking about.
- No database change. A profile is still saved the same way, as one row.

## Screens, in flow order

### A brand-new user

1. ![Start screen, unchanged](01-start-screen.png)
   Picking a goal and days a week here is unchanged from before.
2. ![First fitness-profile question, now with "Or say it your way" underneath the tap options, same as the Start screen](02-chat-training-duration-with-free-text-box.png)
   Tapping "Build my programme" leads straight into the fitness-profile questions.
3. ![Experience result, with the goal answered above it as its own turn](03-chat-experience-result-with-prior-turn-above.png)
4. ![Typing "I train with dumbbells and a barbell" into the free-text box reads the answer and moves straight on to the next question it can't answer (your heaviest dumbbell) — every earlier turn stays visible above](04-chat-free-text-answers-equipment-prior-turns-visible.png)
5. ![Heaviest dumbbell](05-chat-heaviest-dumbbell.png)
6. ![Limitations](06-chat-limitations.png)
7. ![Exercises to avoid](07-chat-avoid-exercises.png)
8. ![Favourite exercises](08-chat-favourites.png)
9. ![Likes and dislikes — the last fitness-profile question, full page: every profile answer so far, stacked above it as its own conversation turn](09-chat-likes-dislikes-full-transcript.png)
10. ![The one-time "that's your profile, now your programme" message, then extra focus](10-chat-profile-done-banner-plus-emphasis.png)
11. ![Days a week](11-chat-days-per-week.png)
12. ![Preferred days](12-chat-preferred-days.png)
13. ![Session length](13-chat-session-minutes.png)
14. ![The end — full page: the whole conversation, profile and programme both, each answer still changeable, then Save](14-chat-summary-full-transcript.png)
15. ![Saved](15-chat-saved.png)

### Settings → Your fitness profile

16. ![Settings, with "Your fitness profile" replacing "Your training needs"](16-settings-list.png)
17. ![Opens straight on your saved answers, each editable on its own — not a step-by-step walk](17-settings-profile-opens-on-saved-answers.png)
18. ![Tapping "Change" on an earlier answer drops its question back in as the active one, at the bottom, with every other saved answer still stacked above](18-settings-profile-change-training-duration.png)
19. ![Answering it returns straight to the review list with the new answer in place](19-settings-profile-change-result-back-to-review.png)
20. ![Saved — says plainly it doesn't touch your current programme, no "Not now"](20-settings-profile-saved-doesnt-touch-programme.png)

### Build a new programme, once you already have a profile

21. ![Opens straight on the goal question — no form screen first, and nothing pre-chosen](21-build-new-programme-goal-not-preselected.png)
22. ![Answering goal goes straight to the next programme question](22-build-new-programme-emphasis-next.png)

## What's new since the last review (2026-12-23)

Everything that was deliberately left for later in the first pass is built now: the equipment "where do you train?" rework, the combined days question, "recommend a session length for me", training kind/pregnancy/name/age/gender (already shipped overnight and screenshotted separately — not repeated here), and Hourglass/Inverted triangle. These screens replace screens 11–13 above (the old separate "Days a week"/"Preferred days"/"Session length" questions) and extend the equipment question — everything else in this pack is unchanged.

23. ![Equipment is now "Where do you train?" first — At home, or Gym](23-equipment-where-do-you-train.png)
24. ![Tapping "Gym" answers it as fully equipped, no checklist follows](24-equipment-gym-confirmed.png)
25. ![Tapping "At home" shows a short real checklist — squat rack (counts as rack + barbell), and now a separate "Barbell" tick (a code-review fix, see below) so a bare barbell with no rack isn't lost](25-equipment-home-checklist-with-barbell-option.png)
26. ![Days a week and preferred days are now one question — tick specific days, or just say how many if it doesn't matter which](26-days-combined-question-empty.png)
27. ![Ticking specific days sets the count too — the "how many" buttons disappear once any day is ticked](27-days-combined-question-ticked.png)
28. ![Session length now offers "Recommend one for me" beside the five lengths](28-session-length-before-recommend.png)
29. ![Tapping it shows the reason and highlights a length — it's still just one of the buttons, so you see why before it's final and can tap a different one instead](29-session-length-recommended-reason-shown.png)
30. ![Hourglass and Inverted triangle, the two new focus options, each with what they mean right there](30-emphasis-hourglass-inverted-triangle-options.png)
31. ![The pregnancy/post-natal question, unchanged from the first pass, shown again here for context](31-pregnancy-question.png)
32. ![Answering "Pregnant"](32-pregnancy-answered.png)
33. ![What it leads to: the programme review screen refuses to generate, with advice to see a doctor or a qualified trainer instead — the same block that was already shipped and screenshotted as a message; this shows it in the actual screen it appears on](33-programme-review-pregnancy-blocked.png)

### Hourglass vs. Inverted triangle vs. no focus — how big the difference actually is

Real output from the generator, same profile (hypertrophy, 3 days a week, full equipment, everything else default) — only the focus option changes:

- **No focus**, three sessions: Back Squat/Bench Press/Row/Plank/Curl · RDL-to-upright-row/Shoulder Press/Lat Pulldown/Pallof Press/Tricep Kickbacks · Hip Thrust Machine/Incline Press/Cable Row/Side Plank/Lateral Raises.
- **Hourglass** turns the plain Back Squat into Sumo Squats (more glute-biased) and repoints the accessory work at glutes/shoulders/upper back: Glute Bridge and Lateral Raises replace the Curl; Front Raises, Face Pull and Cable Kickback replace generic arm work across the week.
- **Inverted triangle** does the same for shoulders/chest/upper back: Bench Flyes and Lateral Raises replace the Curl and Tricep Kickbacks.
- **The size of the difference**: across the week, sets landing on Hourglass's target muscles (glutes, shoulders, upper back) go from **15 with no focus to 39 with Hourglass picked** — more than double. Sets on Inverted triangle's target muscles (shoulders, chest, upper back) go from **15 with no focus to 36 with Inverted triangle picked**. Total sets per session is unchanged either way (nothing is added, only redirected) — this is the full size of what the lighter, this-week version can do; the bigger "genuinely more volume" version is logged in `BACKLOG.md`'s Discovered section as future work.

### Two real bugs found and fixed only by running the app

- `/code-review` caught, and running the app then confirmed: the home equipment checklist only let "Squat rack" carry a barbell, so a saved profile with a bare barbell and no rack would open correctly unticked, and tapping Done would silently drop the barbell. Fixed with a separate "Barbell" tick (screen 25).
- Exporting the pregnancy check as a plain function from a `"use server"` file broke the whole app at build time — Next.js requires every export of a `"use server"` file to be async. `pnpm test` and `pnpm typecheck` both stayed green throughout, since neither loads that file through webpack; only starting the real dev server to take these screenshots caught it. Fixed by moving the check into its own plain module. Worth knowing for next time: a small helper can't just ride along in a Server Actions file, however tempting.
- Also caught by actually clicking through this flow (not by any test): tapping "Recommend one for me" answered the session-length question immediately, the same way tapping a length would — so once you'd already reached the summary once, the reason was never actually seen before the question disappeared. Fixed: it only pre-highlights a length and shows the reason now; you still tap a length to confirm, same as every other question.

## How to try it yourself

- `pnpm --filter @buff-not-bored/web dev`, then open the app.
- For the brand-new-user flow, visit with no fitness profile saved yet.
- For the "build a new programme" and Settings flows, finish onboarding once first, then try Home → "Build a new programme", and Settings → "Your fitness profile".

## Deviations and open questions

- Kept to plain, unstyled layout throughout (design-first screen, per the agent guide) — styling is a separate pass later, same as the rest of the setup conversation.
- "Build a new programme"'s goal question offers three goals (Get stronger / Build muscle / General fitness) — it doesn't show the Start screen's fourth "Circuits" chip, because that chip was never a real goal to begin with; it's a shortcut straight to the fixed Circuit workout that bypasses the generator entirely, something only the Start screen's own form ever offered. Not new to this slice, just more visible now; lines up with the already-discussed, deferred direction of dropping Circuits as a goal chip.
- Known gap, flagged not fixed (`/code-review`, pre-existing, more reachable now that Settings shares the same save path): saving any fitness-profile edit still unconditionally clears a shared "paused build a new programme" draft, even an unrelated one left paused elsewhere. Needs its own, larger fix later.
- Everything that was originally left out of this slice (equipment rework, Cardio/Classes split, Hourglass/Inverted triangle, pregnancy/post-natal, name/age/gender, "recommend a session length for me", combining the days questions) is now built — see "What's new since the last review" above and `BACKLOG.md` (S-024) for the full detail.
