# The setup chat — "Or say it your way"

## What was built
- **The Start screen now matches your screenshot**: the dark heading card, goal chips ("My first pull-up", "Feel stronger", "Ease back in", "Just less bored"), the "Or say it your way" free-text box, days a week, and "Build my programme".
- **Typing free text reads it with our own code — no outside AI, no account, no running cost.** It picks out what it recognises (goal, days a week, session length, equipment, injuries/limitations, exercises to avoid) and shows you exactly what it caught before anything is saved.
- **Nothing is ever assumed silently.** Whatever it reads goes straight into the same one-question-at-a-time setup conversation already built — anything it didn't catch (or got only partly) is still asked directly, and anything it did catch is shown pre-filled there for you to confirm or change, same as the summary at the end always was.
- **The goal chips don't cover "build muscle"** — that's deliberate, to match your screenshot exactly, which only shows four chips. Free text covers it (try typing "build muscle").
- **Days a week stays capped at 2–4**, same as the rest of the app. Your screenshot shows a 5th option; the book supports 5+ sessions a week, but only as a split (e.g. upper/lower), and the generator only builds full-body sessions today. A real split is a bigger, already-planned later step (ROADMAP R-02), not something I could safely fold into this — flagged below.
- **The part that reads your text is kept separate** from the chat itself, so a real AI model could replace just that piece later without touching anything else.

## Screenshots (390 × 844, in flow order)

| | |
|---|---|
| ![](01-start-screen-empty.png) | **01 · Start screen**, matching your screenshot's layout: heading, four goal chips, free-text box, days, Build button appears once a goal's picked. |
| ![](02-goal-chip-picked.png) | **02 · "My first pull-up" picked.** Days a week appears. |
| ![](03-days-picked.png) | **03 · 3 days picked.** Only 2–4 shown — no 5, see "Questions for you" below. |
| ![](04-free-text-typed.png) | **04 · Typing it instead**: "Three days a week, dumbbells, absolutely no push ups". |
| ![](05-free-text-understood.png) | **05 · "What did you catch?"** Shows exactly what it read, with a Continue/Start over choice — nothing is saved yet. |
| ![](06-conversation-nothing-recognised.png) | **06 · Continuing when nothing's recognised** ("hello there" as a test) lands you at the very first question, same as today — the chat never gets stuck or silently guesses. |
| ![](07-conversation-prefilled-from-text.png) | **07 · "I want my first pull-up, four days a week"** — continuing lands on the same first question, but "Get stronger" is already picked for you to confirm (not silently saved). |

## How to try it yourself
Go to Home with no training needs saved (or `/programme/new` if you already have a programme), then either tap a goal chip, or type something in "Or say it your way" and tap "What did you catch?".

## Deviations and things to know
- **5 days a week isn't offered.** The book (NSCA) supports higher frequencies for more experienced people, but only by splitting the week (e.g. upper/lower), which the generator doesn't build yet — that's already planned as later work. Offering 5 today would either silently fall back to a full-body day 5 times a week (not something the book actually recommends) or need new generator work beyond this slice. Let me know if you'd like that bumped up in priority.
- **The reader is simple keyword/phrase matching, not true understanding.** It catches common, clearly-stated phrasing (exact numbers, named equipment, named injuries, "no/avoid X"). Anything phrased unusually just falls through to the normal questions — which is the intended safety net, not a bug.
- **An "avoid" mention it can't match to a real exercise** (e.g. "no burpees", which isn't in the library) isn't dropped — it's kept as a note for you to see on the summary screen, worded as "Avoid: burpees", so nothing typed disappears silently.
- Training duration, kind of training and technique confidence (what decides your experience level, and therefore how hard the programme starts) are **never** guessed from text — always asked directly, since getting that wrong matters more than the others.

## Questions for you
- Happy to leave 5 days out for now, as above? Or would you like a real split added sooner, ahead of its current place in the plan?
- The goal chips exactly match your screenshot (no "build muscle" chip) — happy with free text being the only way to reach that goal, or would you like a fifth chip for it too?
