# The setup chat — "Or say it your way"

## What was built
- **The Start screen now matches the look of your screenshot**: dark navy background, a blue-to-pink sky with a simple line figure, bold white left-aligned heading, dark filled pills (white when selected), a dark free-text box, full-width pills for days, and a full-width orange-gradient button. This styling is scoped to this one screen — the rest of the app keeps its current look.
- **The choices use our own programme names**, not the screenshot's wording: Get stronger, Build muscle, General fitness, Circuits — matching what you asked for and what S-020 already offered, so "Build muscle" (hypertrophy) has its own chip again.
- **Typing free text reads it with our own code — no outside AI, no account, no running cost.** It picks out what it recognises (goal, days a week, session length, equipment, injuries/limitations, exercises to avoid) and shows you exactly what it caught before anything is saved.
- **Nothing is ever assumed silently.** Whatever it reads goes straight into the same one-question-at-a-time setup conversation already built — anything it didn't catch (or got only partly) is still asked directly, and anything it did catch is shown pre-filled there for you to confirm or change, same as the summary at the end always was.
- **A back link ("← New programme") only shows when you reach this screen from "Build a new programme" on Home** (once you already have one) — there's nothing to go back to for a brand-new user, so it's left off there.
- **Days a week stays capped at 2–4**, same as the rest of the app (see "Deviations" below for why there's no 5th option, unlike your screenshot).
- **The part that reads your text is kept separate** from the chat itself, so a real AI model could replace just that piece later without touching anything else.

## Screenshots (390 × 844, in flow order)

| | |
|---|---|
| ![](00-home-with-new-programme-button.png) | **00 · Home, once you already have a programme.** The new "Build a new programme" link (from the "Show my real plan on Home" work) leads here. |
| ![](01-start-screen-new-user.png) | **01 · A brand-new user's Home** — same screen, no back link (nothing to go back to yet). |
| ![](02-start-screen-via-build-new-programme.png) | **02 · Reached via "Build a new programme"** — the back link appears. |
| ![](03-goal-picked.png) | **03 · "Get stronger" picked.** Days a week appears. |
| ![](04-days-picked.png) | **04 · 3 days picked.** Only 2–4 shown — no 5, see "Deviations" below. |
| ![](05-free-text-typed.png) | **05 · Typing it instead**: "Three days a week, dumbbells, absolutely no push ups". |
| ![](06-free-text-understood.png) | **06 · "What did you catch?"** Shows exactly what it read, with a Continue/Start over choice — nothing is saved yet. |
| ![](07-conversation-nothing-recognised.png) | **07 · Continuing when nothing's recognised** ("hello there" as a test) lands you at the very first question, same as today — the chat never gets stuck or silently guesses. This next screen is the existing, already-built setup conversation (S-015) — its own look is unchanged; see "Deviations" below. |
| ![](08-conversation-prefilled-from-text.png) | **08 · "I want my first pull-up, four days a week"** — continuing lands on the same first question, but "Get stronger" is already picked for you to confirm (not silently saved). |

## How to try it yourself
Go to Home — brand-new, it opens straight into this screen; already on a programme, tap "Build a new programme". Then either tap a goal, or type something in "Or say it your way" and tap "What did you catch?".

## Deviations and things to know
- **The dark styling covers the Start screen only** — screenshots 07 and 08 show the existing question-by-question conversation it leads into, which keeps its current plain, light look. Restyling that whole conversation (14 different question types, plus the summary) to match is a bigger, separate job — happy to take it on if you'd like the same treatment carried through, now that the overall look is agreed here.
- **The line figure is an original simple drawing in the spirit of yours**, not a copy of it — a plainer, abstracted shape.
- **5 days a week isn't offered.** The book (NSCA) supports higher frequencies for more experienced people, but only by splitting the week (e.g. upper/lower), which the generator doesn't build yet — that's already planned as later work. Offering 5 today would either silently fall back to a full-body day 5 times a week (not something the book actually recommends) or need new generator work beyond this slice.
- **The reader is simple keyword/phrase matching, not true understanding.** It catches common, clearly-stated phrasing (exact numbers, named equipment, named injuries, "no/avoid X"). Anything phrased unusually just falls through to the normal questions — which is the intended safety net, not a bug.
- **An "avoid" mention it can't match to a real exercise** (e.g. "no burpees", which isn't in the library) isn't dropped — it's kept as a note for you to see on the summary screen, worded as "Avoid: burpees", so nothing typed disappears silently.
- Training duration, kind of training and technique confidence (what decides your experience level, and therefore how hard the programme starts) are **never** guessed from text — always asked directly, since getting that wrong matters more than the others.

## Questions for you
- Happy to leave 5 days out for now, as above? Or would you like a real split added sooner, ahead of its current place in the plan?
- Want the dark styling carried into the rest of the setup conversation too (the 14 questions and the summary), or leave that for the bigger UX review?
