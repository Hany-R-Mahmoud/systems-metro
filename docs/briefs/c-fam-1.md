# c-fam-1

Goal: families `rush-fleet` (L03-S09), `rush-pool` (L05-S09), `rush-shards` (L06-S09), and the station `L04-S09` on the existing family `rush-hour`. About 45 tool calls.

Worktree (work only here): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim-fam1`, branch `c/fam-1`.
Files you own: `content/families/<your families>/` (`family.json`, `cases.json`, `expected.json`, `solve.js`), `content/lines/<line>/<your stations>.json`, `docs/worker-notes/c-fam-1.md`. Nothing else.

Read: `docs/model-extensions.md` ("Shapes", "Rules" and your models only), `docs/plan-c.md` sections 5 to 7, `data/contract.md` sections 3.2 and 9, `content/families/rush-hour/family.json` and `solve.js` (your pattern), `content/knowledge/L13.json`, your stations in `data/curriculum.json`.

Also yours: `content/families/rush-hour/family.json`. Its `view` was written before plan section 5 was final: give its paths the `$.` prefix, move part numbers from `facts` to `stats` on the parts, drop targets from `facts`, and give the nodes `at`. Leave its `cases.json` and `expected.json` untouched.

For each family:
1. `cases.json`: `family`, `replay`, `model`, 6 to 9 `cases`. Realistic, round example numbers. At least one build passes. Every check fails in at least one case, and fails alone wherever the model allows it. Use a second scenario when one can't show this, and to show the other side of the trade-off (a toggle that is right in one scenario and wrong in the next).
2. `expected.json`: written from the Python oracle's output (`python3 oracle/families/<family>.py` with the cases on standard input), never from the engine and never by hand.
3. `solve.js`: exports `solve` and `judge` from `../_model/model.js`, and `generate(seed, tag)`. It also exports `accepts(c)`: a list with one build that passes `judge`, found with the model's `findPass(c, ranges)` as in `rush-hour/solve.js`. Keep the ranges small enough that the search ends within half a second, and equal to `view.parts`. Pick a passing build first, set the targets from it with a small margin, then change the build so that it fails. No single part count or toggle may be right for every seed. Numbers stay round and believable.
4. `family.json`: `template: "build"`, `rules`, `replay`, `view` as in plan section 5 (paths start with `$.`). Labels at most 24 characters, units short, `fail` sentences at most 110 characters, saying what happened and not what to do. At most 4 facts, 4 parts and 5 checks. Diagram: at most 7 nodes, every node with `at: [column, row]`, `piece` from the contract's list.

For each station (shape in contract 3.2):
5. `card.points`: 3 to 6 sentences of at most 160 characters, each one idea, plain English for an adult: what the system must do, the trade-off, the rule in words, and one sentence that says what the simplified model leaves out. No em dashes, no slogans. `card.diagram`: at most 6 nodes, designed from the rules. `card.rules`: the rules the points state. `steps`: one step, `{ "family", "tag", "required": true }`, `tag` equal to the family name. Add `"first": "<case id>"`: the case to play first, whose build fails one check and is close to a passing one.
6. Original work only (contract section 9): your own words and your own diagram; no names of courses, products or real transit systems; nobody opens the repository named in `data/owner-words.md`, and no web pages are needed.

Checks to run, only for your families: `node tests/c/check_families.mjs <family>` and `python3 tests/c/check_seeds.py <family> 200`. Don't change the engine, the oracle or the checks; if you think one is wrong, stop on that family and say why.
Rules: no git commits, no sub-agents, no browsers, no `pkill`/`killall`. Read files with Read; simple single commands with absolute paths.
Done when both checks pass for every family you own. After about 45 tool calls stop, write what remains in your notes and report.
Report in 12 lines or fewer: done or not, files touched, check results per family, open issues.
