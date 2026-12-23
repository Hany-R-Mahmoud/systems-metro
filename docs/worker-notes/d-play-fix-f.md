# Play fixes F (lines 2, 3, 7)

Five points from a phone test. No answer key, accepted answer or `correct` changed.

1. `least-conn-cause` replay: each request now has two frames, the choice ("Before request 1: ...", counts before it arrives) and the arrival (counts with it). The close frame gives the new open counts, not the number closed. The `judge` note says "Before the next request: ...".
2. `offset-resume-cause` replay, right answers only: one more frame per pay message, showing where a new consumer starts after a crash just after it. With two pay messages both fit (13 frames at most).
3. Not fixed, template change needed (below).
4. K706 and K707 say "marks it as done (in a log: commits its offset)" and "message". `ack-crash` is a queue and its board is unchanged. The `offset-resume-cause` board no longer says "job": pay messages show "pay", the others only their number. The case data still uses `kind: "job"`.
5. `page-next-cause`: the first `judge` note and a new last frame say where the named row ended up.

## For the template owner (point 3)

`systems-metro/game/src/play/mark/index.js`, `drawTrays`: the counter is `picks[p].length` of `parts[p].max ?? bound.max`, per tray. No view field counts over all trays, and dropping `max` would change what can be entered.

Needed: a view field such as `"total": "{$.limits.saves}"` or a number path, used for display only:

- tray head text `{picks.flat().length} of {total} in all` when `bound.total` is set;
- free slots `min(max - cards.length, total - picks.flat().length)`, so two empty places are not shown in each tray;
- `check-view` accepting the field.

Refusing a card over `total` would change what can be entered, so that is a separate decision.

## Checks

`tests/d/check.mjs --line L07`, `L02`, `L03`: 0 failures. `check-view.mjs` on the three changed families: no problems. `.logs/scratch-replay-f.mjs`: written cases and 200 seeds at both levels, no throw.
