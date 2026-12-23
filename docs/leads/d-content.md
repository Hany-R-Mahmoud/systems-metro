# Lead D, Content

Read `docs/leads/COMMON.md` first. Your worktree: `.worktrees/d-content`, branch `lead/d-content`, progress file `docs/progress-d.md`.

## Specs
D1 to D5 in `main-prompt.md`: rules with sources, station cards, challenge families, cases, keys, `solve.js` and Python oracles for lines 1 to 12, in the shapes of contract section 3. Lead C writes line 13 and the `build` family of each Build Under Load station; you write the cards of those stations.

## Order
1. **Gold oracle.** A worker writes Python oracles in `/oracle/families/` for `cache-aside`, `ttl-fresh`, `lru-evict` and `availability` from rules K1 to K8, from a literal reading, without opening the package's `_writer/gen_gold.py`. Each must reproduce its file in `data/expected/` with 0 differences. A mismatch is a finding: record it and tell the dispatcher.
2. **D1, line 4 first.** Copy the gold rules, cases and keys into `/content/` unchanged. Complete the nine stations of the Cache Line: cards, the remaining rules (K401 onward) and families. This is the slice the owner plays; send `MERGE READY` when it is whole.
3. **D2 to D5.** One worker per line, up to five lines at once. Order: lines 1, 2, 3, then 5, 6, 7, then 8, 9, 10, then 11, 12. Send `MERGE READY` per line.

## For every line
- A worker opens each source and reads it in this run. Allowed sources and the rule shape are in contract section 3.1. A rule with no source that says it is not written; the station gets a simpler rule that a source does support.
- Oracle and keys before `solve.js`. `solve.js` equals the oracle on every case and on 200 seeds. `generate(seed)` is deterministic.
- At least 8 cases per family, including the boundary and the tempting mistake.
- Reuse a family wherever the same rule decides. Use only the eight templates of contract section 4. Write each family's `view` from `docs/template-views.md` once lead B has merged it; until then leave `view` empty and list those families in your progress file.
- Card points are your own wording, at most 160 characters each. Diagrams use only the 17 pieces of contract section 5; if a station needs another piece, send `NEED:` to the dispatcher.
- Two reviewer workers per line, each fresh, before its `MERGE READY`: a fact reviewer checks every rule against its source (the normal case, the boundary, the tempting mistake) and writes `docs/reviews/facts-<line>.md`; an originality reviewer checks every card and rule statement against its sources for copied or closely reworded sentences and for outside names or logos, and writes `docs/reviews/originality-<line>.md`. One fix round per review.

## Station titles and goals
`data/curriculum.json` is the map. Never edit it. If a title or goal is inaccurate, write the corrected wording in `/content/lines/<line>/titles.json` (station id to title and goal); lead A reads it over the curriculum. Station ids and the count per line stay.

## Sharing lines
When leads A, B or C finish their engines, the dispatcher moves whole lines from your list to them. A line has one owner at a time. Keep `docs/progress-d.md` `## Next` listing which lines are unassigned, running and merged.
