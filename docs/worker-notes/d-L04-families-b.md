# Line 4 families, set b: update-race and stampede-guard

Both families are written: 10 cases each, oracle, keys, `solve.js`, `family.json`, hand answers. The keys were checked by hand against the rules before saving.

## Check result

- `node tests/d/check.mjs --family <family>`: `ok` for both families, but the run exits 1 on 6 lines from `content/knowledge/L04.json`: K401, K402, K403, K407, K408 name source `rfc9111` and K411 names `azure-cache-aside`, neither listed in that file's `ruleSources`. Fix: copy both entries unchanged from `gold.json` (not a file of this worker).
- Views and `check-view` are `SKIPPED` here. `.logs/d/check_views.mjs` binds and judges both families (cases, 200 seeds, hand answers) with lead B's `answer.js` from the `b-board` worktree: ok.

## Design changes

stampede-guard:
- "Load takes: D ms" became "New value cached: from D ms on", so a caller arriving at exactly D has one answer.
- Lock note: "A wait longer than T ms gives up and reads the database", so a wait of exactly T has one answer.
- Ask says "callers that wait for an answer", so the caller that loads is counted.
- Seeded load time is 100 to 400 ms; below that there can be too few distinct arrival times.

update-race:
- Each case has a `note`: a step takes effect when it ends.
- Rule per key: new next read K3; old with the load inside the delete-first gap K411; other old K412.

## Open

- Card point 4 of L04-S08 says "A caller that reaches it goes to the database itself". The key gives the item to a caller that waits exactly the limit. Suggest "A caller that waits longer goes to the database itself."
