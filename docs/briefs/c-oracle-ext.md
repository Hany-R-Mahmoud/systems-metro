# c-oracle-ext

Goal: the Python oracle for the 13 extension models and the rules file. About 40 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-oracle`, branch `c/oracle`.
Files you own: `oracle/sim/model.py` (extend; keep `rush`, `availability` and `dec` working), `oracle/sim/hand_cases.json`, `oracle/sim/check_hand.py`, `oracle/families/rush-*.py`, `content/knowledge/L13.json`, `docs/worker-notes/c-oracle-ext.md`.

Read: `docs/model-extensions.md` (all: it is the spec), `data/contract.md` sections 3.1 and 6, `data/knowledge-rules.json` (shape of `ruleSources` and `rules`; the `systems-metro-model` source). Don't open any `model.js`, any `solve.js` or any `_writer/` folder: the engine must be checked by an independent reading.

Build:
1. In `model.py`: `report(case, build)` and `solve(case)` for every kind of the spec, base included, dispatched on `scenario.model`. For the base kind `solve` stays the gold shape. Exact `Fraction` arithmetic; string output as in "Shapes". One small function per kind, close to the spec's wording.
2. `oracle/families/<family>.py` for `rush-hour` and the 13 families: reads `{"cases": [...]}` on standard input, prints `{"family": "...", "answers": [{ "id", ...solve(case) }]}`; with the argument `--report` it prints `report(case, case.build)` for each case instead. Keep the shared part in `model.py`, so each file is a few lines.
3. `hand_cases.json`: two cases per extension kind that you work out by hand on paper from the formulas, with your hand answer next to it, including one edge each (a count of 0, `"never"`, a fraction that doesn't end, `hotParts` above `shards`, a value exactly at its target). `check_hand.py` compares and prints one line per kind; exit 1 on a difference.
4. `content/knowledge/L13.json`: `ruleSources` with `systems-metro-model` (as in the data file, scope K1301 to K1320) and `rules` K1301 to K1320 in the shape of contract 3.1: `id`, `kind: "model"`, `boundary: "simplified"`, `statement` (the spec's sentence; you may tighten the English but not the meaning), `misconception` (one tempting wrong belief a learner really has, your own words), `sourceId`, `url`, `section`, `dependsOn`.
5. Run `python3 oracle/sim/check_gold.py` and `python3 oracle/sim/check_hand.py`.

If the spec is ambiguous or divides by zero for a legal build (counts of 0 are legal unless a `min` is given), choose the plainest reading, code it, and list it in your notes and report.
Rules: no git commits, no sub-agents, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths. Every sentence is your own wording; nobody opens the repository named in `data/owner-words.md`.
Done when both checks pass and `L13.json` parses with 20 rules. After about 45 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, check results, each reading you had to choose.
