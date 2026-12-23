# c-engine

Goal: the JavaScript engine for the base Build Under Load model, equal to the Python oracle. About 30 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-engine`, branch `c/engine`.
Files you own: `systems-metro/game/src/sim/model.js`, `oracle/sim/sync-model.mjs`, `oracle/sim/check_engine.mjs`, `oracle/sim/check_seeds.py`, `content/families/_model/model.js` (written by the sync script only), `content/families/rush-hour/` (`family.json`, `solve.js`, and unchanged copies of the gold `cases.json` and `expected.json`), `docs/worker-notes/c-engine.md`.

Read: `data/contract.md` sections 3.3, 3.4 and 6; `docs/plan-c.md` sections 2 to 7; `docs/model-extensions.md` sections "Shapes" and "Base model in `report`" only; `oracle/sim/model.py`; the gold files `data/cases/rush-hour.json` and `data/expected/rush-hour.json`. Never open a `_writer/` folder.

Build:
1. `model.js`: one ES module, no imports, no DOM. Exact fractions on BigInt, parsing decimal strings and JSON numbers through their text. Exports `solve(c)`, `report(c, build)`, `judge(c, build)`, and `dec(fraction)`. Dispatch on `scenario.model` (missing means `base`) through a table of kinds, so that 13 more kinds can be added later; an unknown kind throws. For `base`, `solve` returns exactly the gold fields and types. Don't write the extension kinds now.
2. `sync-model.mjs`: copies `model.js` byte for byte to `content/families/_model/model.js`; with `--check` it only compares and exits 1 when they differ.
3. `content/families/rush-hour/solve.js`: `export { solve } from '../_model/model.js'` and `export function generate(seed)`: pure, same case for the same seed. It picks a passing build first, sets the targets from it with a small margin, then sets `build` to a changed build that fails. Vary what the family's `replay` text says. Realistic round numbers; keep counts inside the ranges in `view.parts`. Sometimes the cache must be the answer, sometimes more nodes.
4. `family.json`: `family`, `template: "build"`, `rules`, `replay`, and `view` in the shape of plan section 5. Plain short English written by you, labels at most 24 characters, `fail` sentences at most 110.
5. `check_engine.mjs`: `node oracle/sim/check_engine.mjs` compares `solve` with every key of every family folder under `content/families/rush-*`; and `--seeds <family> <n>` prints a JSON array of `{ seed, case, answer }` for seeds 1 to n.
6. `check_seeds.py <family> <n>`: runs that command, recomputes each answer with `oracle/sim/model.py` and compares every field. It also checks that the starting build fails, that a passing build exists inside the ranges of `view.parts` (search, stop at the first), and that at least 90% of the cases differ. Exit 1 on any failure.
7. Run: `node oracle/sim/sync-model.mjs`, `node oracle/sim/check_engine.mjs`, `python3 oracle/sim/check_seeds.py rush-hour 200`, once each, and again only after a fix.

Equal to a target passes (`<=`, `>=`).
Rules: no git commits, no sub-agents, no browsers, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. Nobody opens the repository named in `data/owner-words.md`; every sentence is your own wording.
Done when all three commands pass. After about 40 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, the check results, open issues.
