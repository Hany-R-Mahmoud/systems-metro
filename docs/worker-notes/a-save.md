# Worker notes a-save

Status: done. `node --check` clean on `save.js` and `transfer.js`; 14 of 14 tests in `tests/a/save.test.mjs` and `tests/a/transfer.test.mjs` pass (moved there per contract amendment 2). Regenerate the samples with `python3 -B systems-metro/tools/transfer_oracle.py`.

## API for the shell
- `save.js`: `KEY`, `blankSave()`, `createStore(storage?)`, plus `normalize`, `mergeSaves`, `MAX_BEST` and the id checks that `transfer.js` uses.
- `store.write(update, { replaceCorrupt })` returns `true` when stored (or in scratch mode). `update` gets the fresh save; its result is merged with it, so a write can add but never remove.
- `store.issue()` is `null`, `'corrupt'` or `'future'`. When storage refuses a write, progress stays in memory for the session and `isSaved()` is `false`.
- `store.onChange(fn)` returns a stop function.
- `transfer.js`: `encode`, `decode`, `merge`, `summary`. `decode` errors: `size`, `prefix`, `encoding`, `checksum`, `future`, `shape`. The plan shows one string (`progress.bad`) for all of them.

## Choices to confirm
- Ids are checked by shape: step `Lnn-Snn#n`, station `Lnn-Snn`, family `lower-case-with-hyphens`. Anything else is dropped from a save and refuses a pasted code.
- A save keeps a `best` above 9 as 9; a pasted code with a value outside 1 to 9 is refused.
- `summary.stations` counts stations opened or with a step done; `families` counts families with a `best` entry.

## Remaining
Nothing from the brief. Not tried in a real browser (no page uses these modules yet).
