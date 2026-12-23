# c-engine-ext

Goal: the 13 extension kinds in the JavaScript engine, equal to the Python oracle. About 35 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-engine`, branch `c/engine`.
Files you own: `systems-metro/game/src/sim/model.js`, `content/families/_model/model.js` (sync script only), `tests/c/`, `docs/worker-notes/c-engine-ext.md`.

Read: `docs/model-extensions.md` (all: it is the spec) and `systems-metro/game/src/sim/model.js`. Don't open `oracle/sim/model.py` or `oracle/families/`: write from the spec, so that the comparison proves something.

Build:
0. `dec`: drop the 30-place limit. A decimal that ends is written exactly, however long; only one that never ends is cut to 12 places. The special case for the base `solve` then goes away.
1. Add the 13 kinds to the `KINDS` table: `fleet`, `pool`, `shards`, `burst`, `zones`, `shortener`, `limiter`, `feed`, `chat`, `notify`, `files`, `complete`, `video`. One small function each, close to the spec's wording. A build field that is missing counts as 0 or false.
2. `tests/c/check_random.mjs <n>`: for every kind, base included, makes `n` seeded random scenarios and builds (counts from 0 or the field's `min`, toggles both ways, decimals as strings, some values exactly at a target), and prints JSON `{ family: [{ case, solve, report }] }`.
3. `tests/c/check_random.py <n>`: runs it, sends each family's cases to `oracle/families/<family>.py` on standard input, plain and with `--report`, and compares every field. One line per family; exit 1 on a difference.
4. `tests/c/check_seeds.py` works for every `rush-*` family through `oracle/families/<family>.py`, not `model.rush`. Besides the engine comparison it checks per family: the starting build fails, a passing build exists in the ranges of `view.parts`, and at least 90% of the cases differ.
5. `tests/c/check_families.mjs [family …]`: for every `content/families/rush-*`, or only the named ones: `solve` equals `expected.json`; at least one case passes; every check id of the kind fails in at least one case; every check id has an entry in `view.checks`, and every `rules` entry covers the rules of its checks; every `$.` path in `view.facts`, `view.parts[].cost` and `view.parts[].stats` exists in every case; every case's build is inside the ranges of `view.parts`.
6. Run the sync script, then `node --check` on `model.js`. The oracle files reach this worktree when your lead merges them; until then run step 2 only, and say so.

Rules: no git commits, no sub-agents, no browsers, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. If the spec is ambiguous, choose the plainest reading and list it.
After about 40 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, check results, each reading you had to choose.
