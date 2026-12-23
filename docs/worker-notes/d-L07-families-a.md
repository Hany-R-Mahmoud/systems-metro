# Line 7 families, set a

Families: `queue-spike`, `queue-outage`, `fanout-count`, `ack-crash`, `dedup-window`, `partition-pick`, `order-kept`. All have oracle, cases (9 or 10), keys, `solve.js`, `family.json` and sample answers. No station sets `first`; the first case of each file is a plain one.

## Results

- `node tests/d/check.mjs --family <family>`: each family is `ok`. The one failure left is the `systems-metro-model` source in `gold.json`, which is not from these files.
- Seeds 0 to 99 at levels 0 and 1: `solve` equals the oracle, the view binds, sizes and dial starts hold.
- `.logs/l07a-build.mjs` wrote `cases.json`, `family.json`, the sample answers and the keys (only where the oracle matched the hand answers). `.logs/l07a-level1.mjs` is the level check.

## Design changes and choices

- Board facts add the game settings the design left to the card: what the worker does while up, that history is not replayed, that confirmed messages are not sent again, that a kept id is skipped and a skipped copy saves nothing, and the key remainder rule for partitions.
- `queue-spike`: the limit applies at the end-of-second count, and the board says so. Every dial starts at 0; generated cases always have answers above 0.
- `fanout-count`: every dial starts at 30 (no generated answer is 30), max 80.
- `partition-pick`: `tests/d/check.mjs` counts only top-level `items` for `sort` and ignores `parts[].items`, which lead B's view language and `check-view.mjs` allow. The view binds a top-level `items` (the first part's) that the screen never uses. Fixing the check tool would let it go.

## Open

- Nothing was viewed on screen.
