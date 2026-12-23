# c-engine notes

Done, including the four changes from contract amendment 2 and the red-team. No commits.

## Checks
- `node oracle/sim/sync-model.mjs` (and `--check`): copies the engine.
- `node tests/c/check_engine.mjs`: 9 cases, 0 mismatches (`solve` and `judge`).
- `python3 tests/c/check_seeds.py rush-hour 200`: 200 distinct, 0 failures.

## Adding a kind
- Add `name: (scenario, build) => ({ values, checks })` to `KINDS` in `model.js`. Return exact numbers and build checks with `check(id, actual, op, limit, rule)`. `report` does the formatting and rounding. Then run the sync script.
- A family's `solve.js` exports `solve` and `judge` from `../_model/model.js`; `check_engine.mjs` calls both.

## Choices to confirm
- Base `solve` stays exact with no place limit, because gold availability keys reach 34 places. Base `report` cuts past 30 places to 12, per the new rule, so its availability can differ in text from `solve`.
- `limit` is rounded half up if it ever does not end within 30 places (the rule names only `values` and `actual`; no base limit does this).
- `check_seeds.py` recomputes with `model.rush`; a non-base family needs the oracle's dispatch function there.

## Open
- Root `package.json` has no `"type": "module"`, so Node 24 warns when it loads the families' `.js` files (they still run). Dispatcher's file.
- `report` has no oracle comparison yet.
