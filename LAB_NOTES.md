# Lab notes — Home design exploration

A prototype of a new look and three new structures for Home, on branch
`prototypes`, started fresh off `origin/main`. No PR opened — Maeve asked
to see screenshots first. Nothing here touches a shipped screen.

## Where it lives

- `apps/web/app/globals.css` — ten new design tokens (see below), added
  alongside the existing ones.
- `apps/web/components/ui/lab/` — `LabButton`, `LabCard`, `LabBadge`: dark-
  theme versions of the three shared components Home uses, same API as
  the real `Button`/`Card`/`Badge`.
- `apps/web/components/AppShell.tsx` — one added line so `/lab` routes
  skip the real header/bottom nav and lay out their own frame. Every
  other route is untouched.
- `apps/web/app/lab/` — the prototype itself, entirely new, nothing here
  is reachable from the real app:
  - `layout.tsx` — loads the Gabarito/Figtree fonts for this subtree only.
  - `home/data.ts` — fake data for seven "situations"; no database or AI.
  - `home/page.tsx` — the control panel + phone frame + whichever version
    is selected.
  - `home/VersionA.tsx`, `VersionB.tsx`, `VersionC.tsx` — the three takes.
  - `home/workout/page.tsx` — a stub screen the main path taps through to.

## The tokens

| token | value | used for |
|---|---|---|
| `page` | `#080B2A` | the screen background (given) |
| `card` | `#12163A` | ordinary cards |
| `card-raised` | `#1B2050` | the card that should sit above the page — the main CTA card, chat bubbles |
| `text` | `#F5F6FA` | body text |
| `text-quiet` | `#A6ACCE` | secondary/muted text |
| `text-on-primary` | `#080B2A` (same as page) | text sitting on a solid primary/secondary button |
| `primary` | `#FF7A33` (orange) | the one main call-to-action on a screen |
| `secondary` | `#5B9BFF` (blue) | section labels, links, informational accents |
| `border` | `#626AB4` | card/control outlines |
| `line` | `#5B9BFF` (same as secondary) | the progress line in version C — deliberately the same blue as `secondary`, so the line and "in progress" reads as one family, not a third colour |

Contrast checked against WCAG 2.1 (AA text needs 4.5:1, AA non-text/UI
needs 3:1) — the full numbers are in the comment above the tokens in
`globals.css`. Worth having a look at in particular:

- `text` and `text-quiet` both pass comfortably on every surface (8.6:1
  and up).
- `primary` and `secondary` read best with **dark** text on them, not
  white — that's why `text-on-primary` is the dark navy, not white.
  White text on the orange only reaches 2.6:1; navy text reaches 7.4:1.
- `border` is a lighter, bluer tone than you might expect for a
  "border" — a navy-on-navy border doesn't clear 3:1, so it's pulled
  brighter until it does (3.9:1 on the page, 3.5:1 on a card).

Fonts: Gabarito for headlines, Figtree for body text, loaded via Google
Fonts for this prototype only — the real app still uses the system font
everywhere else.

**A genuine browser bug, not just a typo:** the first version of the
`font-headline`/`font-body` tokens chained `var(--font-gabarito), "Gabarito",
var(--font-sans)` — and Chromium silently fell back to the plain system
font for the whole value, with no error. Confirmed it's specifically "a
custom property whose value *starts* with a `var()` reference to another
custom property" that fails once it's referenced a second time through
yet another custom property — moving the quoted literal first fixed it
(`"Gabarito", "Gabarito Fallback", var(--font-sans)`). Worth remembering
for any future token that chains fonts or other `var()`-referencing
values.

## The three versions

Same fake data, three different shapes — not just three palettes:

- **A — one workout, one button.** Flat: one card, one headline, one
  button whose label and destination change with the situation. No
  check-in prompt, no session picker. The bet: trust the single button
  to carry the whole decision.
- **B — check-in leads into the session.** A short run of chat bubbles
  (app asks, you answer) ending in the app's own read of today's
  session, then the button. Every situation — including setup and rest
  days — is framed as a short back-and-forth, not a card of facts.
- **C — a continuous line into today.** A vertical timeline connects
  recent sessions to today's node, and today's node *is* the CTA card,
  not a separate block underneath. Time away is one more marker on the
  same unbroken line ("Time away — no catching up needed"), never a
  broken streak or a count of days missed.

All three were checked in a running browser, not just by reading the
code, per the project's rule of thumb that real bugs have twice only
shown up that way.

## What's ready to bring back, what's throwaway

**Ready, if a version is picked:**
- The ten tokens in `globals.css` — final, once Maeve confirms the
  colours and fonts.
- `LabButton`/`LabCard`/`LabBadge` — promote by renaming over the real
  `Button`/`Card`/`Badge` (same API) once the real screens are ready to
  take the new look; until then they can keep living alongside the
  originals.
- The `AppShell` passthrough line can be deleted once `/lab` itself is
  deleted — it has no other purpose.

**Throwaway, whatever's picked:**
- Everything under `home/data.ts` (fake data), `ControlPanel.tsx`,
  `PhoneFrame.tsx`, and `home/workout/page.tsx` (stub) — built only to
  compare versions side by side.
- Whichever two of VersionA/B/C aren't chosen.

**Depends on:**
- Turning a chosen version into the real Home means wiring it to the
  real data (`loadActiveProgramme`, `loadTodayCheckIn`, setup state) in
  place of `data.ts`, and deciding where the check-in step goes for
  real — version B folds it into Home itself; A and C currently leave
  the existing check-in behaviour (which still replaces the whole
  screen until answered, per the known gap in project memory) alone,
  so that's a decision either way, not something this exploration
  settles.

## Known gaps in this prototype

- Only the main path (Start → stub workout) is wired up. Secondary
  links in version A (e.g. "Carry on" for setup) and B/C's setup and
  rest-day buttons don't navigate anywhere — there's only one stub
  screen, and wiring every branch wasn't asked for.
- The "light day" toggle, session picker, and swap-before-accepting
  flows that the real Strength/Today screens have aren't represented
  here at all — this is Home only.
- In version C, when there's only one node on the line (brand new,
  setup paused), the line is drawn the full height of the screen below
  the card — that's by design (an open road ahead), not a bug, but
  worth a second look once a direction is picked.
