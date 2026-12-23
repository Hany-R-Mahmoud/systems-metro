# c-level

Goal: harder cases on a revisit, for all 14 build families (contract amendment 4, point 3). About 30 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-engine`, branch `c/engine`.
Files you own: `systems-metro/game/src/sim/model.js`, `content/families/_model/model.js` (through `oracle/sim/sync-model.mjs` only), `content/families/rush-*/solve.js`, `tests/c/check_seeds.py`, `tests/c/check_engine.mjs`, `docs/worker-notes/c-level.md`. Don't touch `family.json`, `cases.json`, `expected.json` or the oracle.

Read: amendment 4 point 3 in `docs/contract-amendments.md`; `findPass` in `model.js`; three `solve.js` files (`rush-limiter`, `rush-chat`, `rush-hour`).

Build:
1. In `model.js`: `cheapestPass(c, ranges)`: the passing build with the lowest cost inside the ranges, ignoring the case's own budget, or null. One search that drops a branch as soon as it costs as much as the best build so far. `findPass` and it share their code.
2. In `model.js`: `harden(c, ranges)`: a copy of the case whose budget is exactly the cost of the cheapest passing build, so that only builds with no waste pass, and whose `ask` is `"The budget has no slack now. Change the build until every target is met."` If the starting build passes the new budget too, change one count of it so that it fails. Never change `c`.
3. Every `generate(seed, tag, level = 0)`: with `level` 0 or missing it returns exactly what it returns today; with `level` 1 it returns `harden` of a case whose load is also at the upper half of the family's list. The id ends in `-level-1`. A level 1 case must differ from the level 0 case of the same seed.
4. `check_seeds.py <family> <n> [--level 1]`: everything it checks today, on level 1 cases too, plus: `accepts(c)` is not empty and its cost equals the budget; lowering the budget by 1 leaves no passing build (`findPass` is null); the station's first case (`first` in `content/lines/`, or the first case of the file) has slack in its budget, which shows that level 1 is harder. The engine still equals the oracle on every level 1 case.
5. Speed: `generate(seed, tag, 1)` ends within 150 ms on this machine for every family, measured over 50 seeds; `chat` and `limiter` are the slow ones. If the plain search is too slow, order the fields or bound them; don't narrow `view.parts`.
6. Run the sync script, `node tests/c/check_engine.mjs`, `node tests/c/check_handover.mjs`, and `check_seeds.py` for each family with 200 seeds at level 0 and at level 1. Before you change any `solve.js`, save the output of level 0 for seeds 1 to 50 of each family under `.logs/`, and compare after: no difference.

Rules: no git commits, no sub-agents, no browsers, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths.
After about 40 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, check results at both levels, the slowest level 1 time per slow family, open issues.
