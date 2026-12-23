# c-oracle

Goal: a Python 3 reference model that reproduces two answer keys exactly. About 20 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim`. All paths below are inside it.

Files you own: `oracle/sim/model.py`, `oracle/sim/check_gold.py`, `docs/worker-notes/c-oracle.md`.

Read: `data/contract.md` sections 3.4 and 6, `data/knowledge-rules.json` rules K7 to K12, `data/cases/rush-hour.json`, `data/cases/availability.json`, `data/expected/rush-hour.json`, `data/expected/availability.json`.
Never open any `_writer/` folder or `gen_gold.py`. The point is an independent, literal reading of the rules.

Build:
1. `model.py`, standard library only, all arithmetic with `fractions.Fraction` (never float). Parse decimal strings and JSON numbers exactly. Functions: `rush(case) -> dict` (every field of the rush-hour key except `id`), `availability(case) -> dict` (every field of the availability key except `id`), and `dec(fraction) -> str` giving plain decimal notation with no trailing zeros and no exponent; it raises if the value has no finite decimal form.
2. `check_gold.py`: computes both families from the cases, compares every field of every case with the key, including the key set and JSON types, prints each difference and a final line `rush-hour: N cases, D differences` and `availability: N cases, D differences`; exit code 1 on any difference.
3. Run `python3 oracle/sim/check_gold.py`.

If a rule and a key disagree, keep the literal reading in the code, do not special-case an id, and describe the disagreement in your notes: case id, field, rule reading, key value.

Rules: no git commits, no sub-agents, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths.
Done when both final lines show 0 differences, or each difference is explained.
Report in 12 lines or fewer: done or not, files touched, the two final lines, open issues.
