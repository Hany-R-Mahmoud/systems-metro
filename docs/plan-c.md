# Plan, lead C

1. Stack: plain ES modules, BigInt fractions, no dependencies. Oracle: Python 3 standard library. Checks: `node --check`, `node` scripts, `python3`.
2. Folders
   - `oracle/sim/model.py`: every model. `check_gold.py`: gold keys. `check_families.py`: every `rush-*` family's cases against `expected.json`, and 200 seeds against the engine through `seeds.mjs`.
   - `systems-metro/game/src/sim/model.js`: fractions, `solve`, `report`, `judge`. One file, no imports, so it can be copied.
   - `content/families/_model/model.js`: byte copy of it, made by `oracle/sim/sync-model.mjs`. Family `solve.js` files import `../_model/model.js`, so the families folder works wherever it is served.
   - `content/families/rush-*/`: `family.json`, `cases.json`, `expected.json`, `solve.js`.
   - `content/lines/L13/*.json`, `content/lines/L03|L04|L05|L06|L07|L09/*-S09.json`, `content/knowledge/L13.json` (K1301 to K1319).
   - `systems-metro/game/src/play/build/`: template. `systems-metro/game/src/sim/_dev/`: test page, removed before the last merge.
3. Models: `docs/model-extensions.md`. It is the spec for the oracle and the engine.
4. Judging: `judge(case, build)` returns `{ pass, failed: [{ id, actual, limit, op, rule }], report }`. For template `build` the shell calls it instead of comparing `answer` with `solve(c)`: many builds pass.
5. `family.json` `view` for template `build`
   - `label`: `"Simplified model"`.
   - `facts`: `[{ label, path, unit }]`, scenario values to show, for example path `scenario.requestsPerSecond`.
   - `parts`: `[{ id, label, piece, kind: "count"|"toggle", min, max, step, cost, stats }]`; `id` is the build field, `cost` a scenario path or null. `stats` is `[{ label, path, unit }]`, at most 4: what one of this part does (takes 500 req/s, 40 ms, up 99%). The player reads them on the part. `facts` holds only what belongs to no part, at most 4; targets are shown by the checks and are never facts.
   - `checks`: `{ <check id>: { label, unit, fail } }`; `fail` is one plain sentence with `{actual}` and `{limit}`.
   - `diagram`: `{ nodes: [{ id, piece, label, part }], links }`; `part` ties a node to a build field: its count shows as a number on the node, and at 0 or false the node is an empty slot.
   - 2026-12-24: a part may have `setting: true` when its number is a setting (rounds, minutes, page size) and not how many of the part there are. The node then shows "600", not "×600", and is read as "set to 600".
6. Seeds: `generate(seed)` picks a passing build first, sets the targets from it with a small margin, then changes the build so that it fails. The check script proves a passing build exists in the parts' ranges, that the starting build fails, and that seeds differ.
7. Cases per family: 6 to 9; at least one build passes, and each check fails in at least one case, alone where the model allows it.
8. Order
   | Step | Worker | Owns | Needs |
   |---|---|---|---|
   | oracle base | c-oracle | `oracle/sim/model.py`, `check_gold.py` | - |
   | red-team | c-redteam | `docs/red-team-c.md` | plan |
   | oracle extensions | c-oracle-ext | `oracle/sim/` | oracle base, red-team |
   | engine | c-engine | `game/src/sim/model.js`, sync and seed scripts, `rush-hour` generator | oracle base; the extensions after c-oracle-ext |
   | template | c-build | `game/src/play/build/`, `_dev/` | plan section 5 |
   | families 1 | c-fam-1 | fleet, pool, shards, burst, zones, with their stations and L04-S09 | engine, oracle extensions |
   | families 2 | c-fam-2 | shortener, limiter, feed, chat | same |
   | families 3 | c-fam-3 | notify, files, complete, video, `knowledge/L13.json` | same |
   | board | c-board | `play/build/` | lead B's `mountBoard` on `main` |
   | reviews | c-facts, c-original | notes only | families |

9. Amendment 2 replaces section 4: `solve.js` exports `judge(c, answer)` from `_model/model.js`, returning `{ correct, failed, report }`; `generate(seed, tag)`. Paths in `view` start with `$.`. `mount` follows `docs/template-views.md`. Checks live in `tests/c/`. The rules file `content/knowledge/L13.json` is written by c-oracle-ext before the family workers start.

## Red-team decisions
All findings applied in `docs/model-extensions.md` or by amendment 2, except: `keepsUp` and `capacity` that can't fail alone (accepted; the case checker allows it).

10. Added to `view.checks[<id>]` after the content review: `hideLimit: true` (the meter shows the value and met or not met, and the limit only after Run) and `needs: "<part id>"` (while that part is 0 or off, the meter reads "Not used"). `play/build/ruling.js` exports `rulingLines(family, result)`, `[{ id, text, rule }]`, the filled `fail` sentences for the shell.
