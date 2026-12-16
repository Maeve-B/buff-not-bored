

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

### D-023 · Light day: picking a light alternative by shape, and where it never seeds a nudge (2026-12-14, agent, S-017)
- Decision: lightening a session tries every one of an exercise's light alternatives in order, using the first one prescribed the same way (reps vs. timed) as its slot — not just the first alternative listed. Back Squat's list, for example, starts with a timed bodyweight option that can't fill its reps-counted slot; skipping straight to a fallback would have ignored Goblet Squat and Leg Press, both reps-counted and both further down the same list. Only when nothing in the list fits does the exercise stay as-is with one fewer set (floor of one), per D-016.
- A light day's own results must never be read as a reason to go up, and must never become the "last time" a future session compares against. Both checks live where the readiness is actually computed — in the per-exercise "last time" nudge and in the end-of-workout summary — rather than one shared gate, since the two already read `isLightDay` from different places (the store, and the finished session itself).
- Toggling light day is a workout-level choice made before starting, not remembered between sessions: the next session always starts with it off, so each day's choice is deliberate rather than carried over by accident.
- Alternatives: resolving the alternative once Classic Strength and Circuit might ever share this logic for the same exercise — not needed yet, since Circuit's own swap/refresh system is unrelated to `lightAlternativeIds`.
