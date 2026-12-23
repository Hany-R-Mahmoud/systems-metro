# Worker a-build

Done, including amendment 2 and the four plan-review additions. Amendment 2 was applied from the lead's message; the amendment file on `main` was not read.

## Files
- `systems-metro/tools/build-content.mjs`
- `systems-metro/game/src/content.js`
- `systems-metro/game/src/seq/pick.js`
- `tests/a/content.test.mjs`, `tests/a/pick.test.mjs`, `tests/a/fixtures/`
- `compare.js` was written, then deleted before any test of it existed (lead B owns judging).

## Checks
- `node --check` on the five JavaScript files above (not the fixture modules): clean.
- `node --test tests/a/content.test.mjs tests/a/pick.test.mjs`: 10 pass, 0 fail.
- Build on the fixtures into a temp folder: 7 files written.

## For the shell and map workers
- `index.json` and `content.stations`: `{ "L04-S05": [{ family, tag, required }] }`, only stations with content. `required` is true unless the step says `false`.
- `content.station`, `rule`, `source`, `sources`, `family` are async. `curriculum` (titles merged), `stations`, `model`, `version` are plain values.
- `pickCase(family, tag, seed, attempt, first)`: pass the step's `first` as the fifth argument.
- `family()` also returns `data`, the whole `cases.json`, because some have top-level lists (`cache-aside` has `steps`).

## Tool behaviour
- Any problem: exit 1 and nothing is written, so the previous output stays. A half-written file blocks the build until fixed.
- `family.json` must have `view` and `replay`; an empty `view` (`{}`) passes.
- Added from contract 3.2: a `rush-hour` station needs a family with the `build` template.
- It replaces only `index.json`, `knowledge/`, `lines/`, `families/` in the output folder, and refuses if it did not write them.

## Not checked
- The default browser `fetchJson` and `importModule` (no browser run).
- A failed import inside a file that `solve.js` imports stays failed until reload (marked `shortcut:` in `content.js`).
- The tool does not load `solve.js`, so a missing export shows up only in `content.family()`.
- Whether `systems-metro/game/content/` is committed or ignored is not decided; no default-folder build was run.
