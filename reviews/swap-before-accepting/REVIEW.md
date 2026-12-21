# S-014 · Swap a slot before accepting

## What was built
- **A "Swap" button on every slot** of the review screen (S-013), opening a plain list of valid alternatives for that exact exercise.
- Alternatives come from the same "swap group" (equivalent-stimulus exercises) first, filtered by your equipment and limitations — not already used elsewhere in that session. If nothing qualifies, it says so rather than showing an empty list with no explanation.
- Your swaps carry through **Regenerate** only if you make them again (regenerating builds a fresh programme, so swaps reset — the same logic as before this slice), and through **Accept**: the swapped programme is what actually gets saved as yours.
- Swapping is re-checked server-side when you accept, the same way accepting already re-derives and re-checks everything else — so a swap can never sneak in an exercise your equipment can't do, or one that breaks the §6.4 session rules.
- It's a working skeleton only, matching S-013's existing style — plain cards and buttons, no icons or styling pass yet.

## Screenshots (390 × 844, in flow order)

| | |
|---|---|
| ![](01-review-screen.png) | **01 · The review screen**, with a Swap button beside every exercise. |
| ![](02-swap-picker-open.png) | **02 · Tapping Swap on "Back Squat"** opens a plain list of valid alternatives — all in the same squat family, nothing you don't have equipment for. |
| ![](03-after-swap.png) | **03 · After picking "Squat Pulse"**, the slot updates in place, same sets. |
| ![](04-accepted.png) | **04 · Accepting.** The swap is included — this is the same accept flow as before. |
| ![](05-strength-runs-it.png) | **05 · Strength, right after accepting.** Day 1 shows "Squat Pulse", not "Back Squat" — the swap genuinely stuck. |

## How to try it yourself
Save your training needs, go to `/programme/review`, tap **Swap** next to any exercise, pick an alternative, then **Accept**.

## Deviations and things to know
- Only one slot's worth of alternatives are shown per tap — there's no "see why this one" explanation yet on the candidates themselves, only on the overall programme (the existing "Why this programme" card). Could add a one-line reason per candidate later if that's wanted.
- If you swap two different slots to candidates that would've clashed (e.g. both ending up wanting the same exercise), the second picker already knows about your first pick and won't offer it again — this isn't just caught at Accept time.
