# Red team of plan D

One finding per line: plan section, problem, fix. Most severe first. "B views" means `git show lead/b-board:docs/template-views.md` (commit f3f7479, not on `main` yet).

## Plan against contract and lead B

- §3 `board`, `play()`, `accepts`; §7 I1: B views have none of these (`view` binds the case, `solve` keeps the `expected.json` shape, `view.expect` feeds `judge`), so templates would never read `c.board`. Fix: drop `board`, `play` and the I1 amendment; new families return `{answer, rule, ...detail}`; family writers write `view` now.
- §3 limits: plan allows 40-character tile labels, 2 to 8 sort items, 2 to 10 marks, 8 nodes; B views allow 18 on nodes and tiles, 24 on bins and dials, `ask` 110, sort items 3 to 8, marks 2 to 12, 9 nodes. Fix: copy B's limits into §3.
- §3 `view` stays `{}`, §5 and §6: B views exist now, and no step ever fills empty views or runs `check-view.mjs`. Fix: each family writer writes `view` with its family; check tool runs `check-view.mjs` once B's branch reaches lead D.
- §3 template table: nothing ties a station's `play` to a template, but spec section 6 gives Request Journey `trace` and `order` only. Fix: state it and have the check tool compare each step's family template with the station's `play`.

## Gold families (§4)

- §4 `cache-aside`: `aside-read-update-read-read` needs 12 correct tiles (28 offered) against a limit of 8, and the gold ask "in the cache at the end?" has no control. Fix: use B's gold view (7 tiles, one `parts` entry per op, flag `cachedAtEnd`); limit generated cases to 6 ops or fewer.
- §4 `lru-evict`: a mark set cannot answer the gold ask (order of leaving, keys remaining); `lru-06` means tapping every key and `lru-10` means submitting nothing. Fix: use B's gold view (ordered, repeating "Leaves" part plus "Stays" part).
- §4 `availability`, §7 I3: "does it meet the target?" cannot be answered, and turning a value that rounds to 1 into 0.9999 marks a correct player wrong. Fix: use B's gold view (decimal dial 0 to 1 with 4 places, flag `meetsTarget`); delete the four digit dials and the 9999 rule.
- §4 `ttl-fresh`: the board has no field for lifetime and age (same for `lru-evict` accesses and `availability` stages), so the case cannot be read. Fix: `facts` and `strips` from B views, for every family.

## Oracle and check tool (§3, §6)

- §3 "expected.json is made by hand-checking its output": one worker writes oracle, keys and `solve.js`, so one misreading passes all three. Fix: the fact reviewer works out boundary and trap cases per family from the rule text alone, without seeing oracle or keys, and compares.
- §3 pool families: the oracle table keyed by item id never reads the item text, so a wrong or swapped label passes with both sides equal. Fix: key the oracle table on the exact item text (or on the stated property carried in the case).
- §6 "`play` accepts the expected answer": tautological, and Python never sees the mapping to board answers, so a wrong `view.expect` passes. Fix: run B's `judge` on a few hand-written right and wrong board answers per family, gold included.
- §3 "at least 60 distinct cases": ids carry the seed, so 200 ids are always distinct. Fix: count distinct content with `id`, `note` and `ask` removed.
- §6 pass condition: zero families checked, a missing answer id or a station with no file can still exit 0. Fix: compare id sets both ways, require every `curriculum.json` station of the checked line to have a file and at least one resolved family, and fail on zero checked (skip `rush-hour` by name).
- §6 limits: nothing checks that a dial answer lies inside `min`..`max`, on a step, and differs from `start`. Fix: add that check on all cases and seeds (matters for capacity estimation and `availability`).
- §2.1 rule `kind`: the plan's four kinds leave out `model`, which gold K9 to K12 use, so the check fails on `gold.json`. Fix: add `model`; also require `ruleSources` in gold shape with source ids unique across line files.

## Workers and files (§5)

- §5 worktrees: the second family writer's tree is cut from a branch without the rules writer's uncommitted knowledge, station files and design note; no branch is named (two trees cannot share `d/<line>`) and the four symlinks are missing. Fix: lead commits rules first, then cuts `.worktrees/d-content-<line>b` on `d/<line>b` with amendment 1's links.
- §5 order: no worker writes the gold oracle (lead brief step 1) or `check.mjs`, though family writers need the check green; two of them could each write it. Fix: one first worker writes both and it is committed before any family writer starts.
- §5 gold families: nobody is assigned their `family.json`, `view`, `solve.js` and `generate`; line 9 also needs `availability`. Fix: give all four to one line 4 family writer by name.
- §3 `tag`, §5 reuse: `generate(seed)` takes no tag, so a retry at one station can return the other station's case; a later line adding a tag also edits an earlier line's family while other lines run. Fix: one tag per family; a different part gets its own family, and only the owning worker edits a family.
- §5 rush-hour: lead C adds K rules for queues and zones and `build` cases inside D's `content/`, so `content/knowledge/L0x.json` and `content/families/rush-hour/` can get two writers. Fix: ask the dispatcher to give C `content/knowledge/model.json` (with an id range) and `content/families/rush-hour/`; D's rush cards only cite them, after they merge.

## Stations hard to test (lines 1 to 12)

- §3 one answer per case: B views have no list of accepted answers, so quorum R/W (L06-S06), pool sizes (L09-S05) and "level that prevents it" (L05-S04) are ambiguous. Fix: ask for the smallest R, the smallest size, the weakest level.
- L01-S02 layers, L01-S05 HTTP parts: `place` takes only the 17 pieces, not headers or message parts. Better: `order` header tiles outermost first; request and response as two `parts`, fixing header order or leaving headers as one tile.
- L02-S01 verbs, L02-S02 status classes: five methods and five classes exceed 4 bins. Better: `mark` with one `parts` entry per situation and `max: 1`.
- L02-S07 GraphQL: no template builds a nested query. Better: `mark` the fields to request from up to 12 tiles, given the screen to fill and the schema as `facts`.
- L03-S01 overload: "see what happens" is not a decision. Better: `dial` backlog and wait after t seconds from arrival and service rates.
- L05-S01 keys: `connect` joins pieces, not rows. Better: `mark`, one part per child row, tap the parent row its foreign key names.
- L05-S02 indexes: no index tree to walk. Better: `dial` pages read with a full scan and with the index.
- L06-S05 consistent hashing: the board has no ring. Better: node and key positions as `facts`, `sort` keys to nodes, then `mark` keys that move on a join.
- L06-S08 consistency models: ordering model names is the memory quiz §3 forbids. Better: show read histories as `strips`; `mark`, one part per model, which histories it allows.
- L11-S07 encryption: links cannot be marked. Better: `mark` item tiles, one per hop or stored copy, readable by a stated attacker.
- L12-S01, L12-S02 boundaries: nothing draws a boundary, and several splits are defensible. Better: `sort` tables into owning modules where the case states the single writer of each.
