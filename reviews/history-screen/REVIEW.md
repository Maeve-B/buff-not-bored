# S-007 · History screen (minimal effort, fix later)

## What was built

- History used to only show sessions you'd finished in that browser tab, in memory — reload the page, or open it on another device, and it was empty, even though every session is already saved to the database as you train.
- History now reads your finished sessions back from the database, so it survives a reload and shows up wherever you open the app.
- A session you've *just* finished in this tab still shows the richer detail (how long it took, sets completed) until you reload — everything else shows name, type and date. Duration and set counts for past sessions aren't stored yet, so that's the "fix later" part.
- Least effort of tonight's slices, as agreed — a plain list, no new styling.

## Screenshots

1. ![No workouts yet](01-history-empty.png)
   Nothing logged yet.
2. ![History read from the database](02-history-from-database.png)
   Two earlier sessions, read back from the database after a reload — name, type and date only.
3. ![History mixing this tab's own session with the database](03-history-mixed-local-and-database.png)
   A session just finished in this tab (top) shows its duration and sets completed; the two earlier ones below show only what the database has.

## How to try it yourself

- `pnpm --filter @buff-not-bored/web dev`, then open `/history`.
- Finish a Strength or Circuit session, then visit History without reloading — you'll see the richer entry at the top. Reload the page and it still shows, just without the duration/sets (read back from the database).

## Deviations

- Duration and sets-completed aren't shown for a session read back from the database — they're not stored on the `workouts` table yet, and adding them is a schema change, which needs your sign-off first. Flagged below as a follow-up rather than done tonight.
- Found and fixed two real bugs while building this: a date read back from the database (e.g. "2026-08-20") could show as the day before in some timezones, and could sort out of order against a locally-finished session's full timestamp. Both are fixed now, with tests.

## Open questions

- Worth a follow-up slice to store a session's duration and sets-completed (would need a small schema change — just the two extra columns, nothing structural) so every History entry looks the same, not just today's?
