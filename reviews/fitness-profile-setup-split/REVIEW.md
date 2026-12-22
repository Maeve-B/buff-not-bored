# Your fitness profile, separate from building a programme (S-023)

## What was built

- The old setup conversation asked everything in one flat list — things about *you* (experience, equipment, injuries) mixed in with things about *this one programme* (goal, extra focus, days, session length). It's now two clearly separate groups, in the order: goal first, then your whole fitness profile, then the rest of the programme questions.
- **Your fitness profile** is a new screen in Settings (replacing "Your training needs") — same question-by-question style, but only your profile answers. Editing it never touches your current programme.
- **"Build a new programme"**, once you already have a profile, now opens straight on the goal question — no form screen first. It reuses your saved profile and only asks what it genuinely doesn't know yet (normally nothing, since you've already answered it once).
- A short message marks the moment your profile ends and your programme questions begin, shown once per run.
- Every question you've already answered stays visible above the one you're on, each with its own "Change" — not only at the very end. You can jump straight back to any earlier answer at any point, not just once you reach the final summary.
- Nothing is lost if you edit your profile in Settings while a "build a new programme" run is sitting paused elsewhere — whichever is more current always wins for anything that run isn't actively asking about.
- No database change. A profile is still saved the same way, as one row.

## Screens, in flow order

### A brand-new user

1. ![Start screen, unchanged](01-start-screen.png)
   Picking a goal and days a week here is unchanged from before.
2. ![First fitness-profile question: how long have you been training](02-chat-training-duration.png)
   Tapping "Build my programme" leads straight into the fitness-profile questions.
3. ![Experience result](03-chat-experience-result.png)
4. ![Equipment, with the goal/duration/kind/technique answers already given still visible above, each with its own Change](04-chat-equipment-prior-answers-visible.png)
5. ![Heaviest dumbbell](05-chat-heaviest-dumbbell.png)
6. ![Limitations](06-chat-limitations.png)
7. ![Exercises to avoid](07-chat-avoid-exercises.png)
8. ![Favourite exercises](08-chat-favourites.png)
9. ![Likes and dislikes — the last fitness-profile question, full page: every profile answer so far, stacked above it](09-chat-likes-dislikes-full-transcript.png)
10. ![The one-time "that's your profile, now your programme" message, then extra focus](10-chat-profile-done-banner-plus-emphasis.png)
11. ![Days a week](11-chat-days-per-week.png)
12. ![Preferred days](12-chat-preferred-days.png)
13. ![Session length](13-chat-session-minutes.png)
14. ![The end — full page: the whole conversation, profile and programme both, each answer still changeable, then Save](14-chat-summary-full-transcript.png)
15. ![Saved](15-chat-saved.png)

### Settings → Your fitness profile

16. ![Settings, with "Your fitness profile" replacing "Your training needs"](16-settings-list.png)
17. ![Starts over from the first fitness-profile question, same style as onboarding](17-settings-profile-chat-training-duration.png)
18. ![Experience result](18-settings-profile-chat-experience-result.png)
19. ![Equipment, already ticked from what you answered before, with the earlier answers in this edit visible above](19-settings-profile-chat-equipment-prefilled.png)
20. ![Heaviest dumbbell](20-settings-profile-chat-heaviest-dumbbell.png)
21. ![Limitations](21-settings-profile-chat-limitations.png)
22. ![Summary — profile questions only, no goal, days or session length](22-settings-profile-chat-summary.png)
23. ![Saved — says plainly it doesn't touch your current programme, no "Not now"](23-settings-profile-chat-saved.png)

### Build a new programme, once you already have a profile

24. ![Opens straight on the goal question — no form screen first](24-build-new-programme-goal-first.png)
25. ![Answering goal goes straight to the next programme question](25-build-new-programme-emphasis-next.png)

## How to try it yourself

- `pnpm --filter @buff-not-bored/web dev`, then open the app.
- For the brand-new-user flow, visit with no fitness profile saved yet.
- For the "build a new programme" and Settings flows, finish onboarding once first, then try Home → "Build a new programme", and Settings → "Your fitness profile".

## Deviations and open questions

- Kept to plain, unstyled layout throughout (design-first screen, per the agent guide) — styling is a separate pass later, same as the rest of the setup conversation.
- "Build a new programme"'s goal question offers three goals (Get stronger / Build muscle / General fitness) — it doesn't show the Start screen's fourth "Circuits" chip, because that chip was never a real goal to begin with; it's a shortcut straight to the fixed Circuit workout that bypasses the generator entirely, something only the Start screen's own form ever offered. This isn't new to this slice, but it's more visible now that this question is reachable on its own screen — flagging rather than quietly leaving it unexplained. This lines up with the direction we already discussed (dropping Circuits as its own goal chip, keeping the fixed workout reachable another way), which is deferred to a later slice.
- Left out of this slice on purpose, since it was already large: the equipment "where do you train?" rework; splitting Cardio/Classes out and dropping Machines; "Hourglass"/"Inverted triangle" as named focus options (and the generator change behind them); pregnancy/post-natal handling; name/age/gender; a "recommend a session length for me" option; and combining the days-a-week and preferred-days steps into one. Each of these is noted in `BACKLOG.md` (S-023) so nothing gets lost.
