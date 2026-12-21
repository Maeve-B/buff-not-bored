# S-018 · Adapting from your check-in

**Proposed, not designed** — this is a working skeleton on the Strength overview screen, plain layout, so you can see the behaviour. It's not one of the design-first screens (that's Home/set logging/the progression nudge/onboarding), so it's not blocked on your design — but it'll still want a styling pass in the big UX review.

## What was built

- A poor check-in (bad sleep, low energy, or feeling very sore) now shows a plain banner on the Strength overview offering a light day. It's only a suggestion — nothing is turned on for you.
- Pain you reported in a region (knee, hip, shoulder, etc.) swaps any exercise in today's session that stresses it, before you start, with a one-line reason shown under the swapped exercise. Your programme itself never changes — this only affects today.
- If you report pain in the same region a couple of check-ins running, there's a plain note suggesting you get it looked at by a professional. It never guesses what's wrong, just that it keeps coming up.
- Light day and the pain swap work together correctly: if lightening a day would've landed you back on an exercise that stresses your reported pain, the pain swap still applies on top, so you never end up on something that hurts without an explanation.

## Screenshots

1. ![No adaptation](01-overview-no-adaptation.png)
   Ordinary day, no check-in concerns — looks exactly as before.
2. ![Light day offer](02-overview-light-day-offer.png)
   Poor check-in (bad sleep) — the banner offers a light day; nothing is applied until you tap the toggle.
3. ![Pain swap](03-overview-pain-swap-friday.png)
   Hip pain reported — Friday's Hip Thrust Machine and Leg Press are both swapped (to Glute Bridge and Front Squat), each labelled "Swapped — avoids your reported pain."
4. ![Light day + pain swap together](04-overview-light-day-on-with-pain-swap.png)
   Same hip pain, light day switched on — Back Squat is lightened, and since its light alternative would've still stressed the hip, it's swapped again to Front Squat (no hip stress), with the reason shown.
5. ![Suggest professional](05-overview-suggest-professional.png)
   Hip pain reported again after a couple of days — a plain note suggests seeing a professional, without guessing what's wrong.

## How to try it yourself

- `pnpm --filter @buff-not-bored/web dev`, then open `/strength`.
- To see these states, a check-in needs to exist for today (Home's check-in conversation saves one). Poor sleep/low energy/very sore triggers the light-day offer; pain regions trigger the swap; the same region on two recent check-ins triggers the professional note.

## Deviations

- None from spec §6.6. The swap reason is a single fixed sentence ("Swapped — avoids your reported pain.") rather than naming the specific region — simpler for a first pass; happy to word it differently.

## Open questions

- Wording/placement of the three new bits of copy (light-day offer, swap explanation, professional note) — all unstyled placeholders, open to your design pass.
- Should the swap explanation name the pain region specifically (e.g. "avoids your hip pain") rather than the generic wording above?
