# Line 4 families, set a

Done: `cache-place` (8 cases), `write-outcome` (9), `evict-compare` (8). Hand-worked keys matched each oracle.

## Design changes

- `write-outcome`: added the fact "A read miss: loads the database value into the cache", so the read step is on screen. The flush label is "copy all to database", so it is clear that every waiting write goes.
- `evict-compare`: `keys` (the bins) are in alphabetical order, not arrival order. In arrival order the first bin would always be the FIFO answer.

## Checks

- `node tests/d/check.mjs --family <name>`: each family prints `ok`. Exit code is 1 because of `content/knowledge/L04.json` (below).
- The check tool skips views here (`answer.js` and `check-view.mjs` are not merged). `.logs/d/views.mjs` stands in: bindings, label and fit limits, answer ids on screen, sample verdicts, on all cases and 200 seeds.

## Open

- `content/knowledge/L04.json`: K401, K402, K403, K407, K408 and K411 use `rfc9111` and `azure-cache-aside`, which are not in its `ruleSources`. Fix: copy both entries from `gold.json` unchanged. Not edited here (not my file).
