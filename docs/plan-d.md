# Plan, lead D: content of lines 1 to 12

Every worker of lead D follows this file. The contract (`data/contract.md`, `docs/contract-amendments.md`) wins where they differ, except where section 3 adds to it.

## 1. Folders

| Path | Holds |
|---|---|
| `content/knowledge/<line>.json` | Rules of one line. `content/knowledge/gold.json` is the unchanged gold file (K1 to K12) |
| `content/lines/<line>/<station>.json` | One station: card and steps |
| `content/lines/<line>/titles.json` | Only if a title or goal in `data/curriculum.json` is inaccurate: station id to `{title, goal}` |
| `content/families/<family>/` | `family.json`, `cases.json`, `expected.json`, `solve.js` |
| `oracle/families/<family>.py` | Python oracle of one family |
| `oracle/families/_check/check.mjs` | The check tool (section 6) |
| `docs/worker-notes/d-<line>-design.md` | Family designs of one line, written with its rules |
| `docs/reviews/` | Fact and originality reviews |

`<line>` is `L01` to `L12` in capitals everywhere. Family names are lower-case words with hyphens, unique across lines.

## 2. Rules and cards

1. Rule ids: line `Lnn` uses `K<nn>01` and up, two-digit line number without a leading zero for lines 1 to 9: line 4 is `K401`, line 12 is `K1201`. The shape is the gold file's: `id`, `kind` (`procedure`, `formula`, `fact` or `comparison`), `boundary`, `statement`, `misconception`, `sourceId`, `section`, `dependsOn`.
2. Every source is opened and read in this run. `version` is `read 2026-12-23` or the document's date. `section` is a heading that exists on the page. If no allowed source says it, the rule is not written, and the station gets a simpler rule a source does support.
3. Allowed sources: RFCs and W3C or WHATWG standards; official product documentation; peer-reviewed or widely cited papers; engineering write-ups by the organisation that built the system. Not allowed: course sites, interview-preparation sites, blogs that summarise others, Wikipedia, and the repository named in `data/owner-words.md` or its site. Nobody opens those two.
4. Statements, misconceptions and card points are our own wording. Read the source, close it, then write what it means for a learner. No sentence copied or closely reworded; no names, logos or examples of a course or publisher. Terms of art (cache-aside, quorum) are fine.
5. A card has 3 to 6 points, one idea each, at most 160 characters, plain English for an adult who is new to the topic. The first point says what the thing is for. The last one names the trap the challenge tests, without giving a case's answer.
6. A card diagram uses the 17 pieces only (`client`, `dns`, `cdn`, `balancer`, `gateway`, `service`, `cache`, `database`, `replica`, `queue`, `worker`, `store`, `search`, `lock`, `clock`, `monitor`, `zone`), 2 to 7 nodes, labels of at most 14 characters, link labels of at most 16. It is designed from the rules, never traced from a source's picture.
7. `card.rules` lists every rule the card states. Each point is backed by a rule in that list.

## 3. Families

A family tests one decision. The player works it out from the case; never a memory quiz of worded options. Prefer cases with numbers, sequences, paths or states that a rule computes over fixed-fact sorting. Where a station is about classification, each item is a concrete situation and the rule decides its bin from a property the item states.

`cases.json`: `{ "family", "replay", "cases": [ { "id", "tag", "rules", "ask", ...inputs, "board" } ] }`. `tag` is the family name unless two stations use different parts of it. `ask` is one short sentence that says what to do on the board. At least 8 cases, including the boundary and the tempting mistake; name those two in the case `id` or a `note`.

`expected.json`: `{ "family", "answers": [ { "id", "answer", "rule", ...detail } ] }`. `answer` has the template's shape. `rule` is the rule id that decides, or `rules` for several. `detail` is what a ruling would show (computed values, per-step states).

`board` in a case is what the template draws:

| Template | `board` | `answer` | Compared as |
|---|---|---|---|
| `order` | `tiles: [{id, label}]`, listed shuffled; may include tiles that do not belong | list of tile ids | list |
| `trace` | `diagram: {nodes, links}`, `start` | list of node ids, `start` first | list |
| `place` | `diagram` with `slots: [{id, label}]`, `tray: [{id, piece, label}]` | `{slot: tray id}` | map |
| `connect` | `diagram` with `nodes` and any fixed `links` | list of `[from, to]` | set of directed pairs |
| `sort` | `items: [{id, label}]`, `bins: [{id, label}]` | `{item: bin}` | map |
| `mark` | `marks: [{id, label}]`, optional `diagram` whose node ids are the marks | list of ids | set |
| `dial` | `dials: [{id, label, min, max, step, unit}]` | `{dial: number}` | 1e-9 |

Labels: at most 40 characters for tiles, items and marks; at most 18 for bins, slots and dials. Limits that keep a phone screen whole: 3 to 8 tiles, 2 to 8 items, 2 to 4 bins, 2 to 10 marks, 1 to 4 dials, 2 to 8 nodes. A dial's range has at most 200 steps. Labels never give the answer away.

`solve.js` is an ES module, pure, no imports outside its folder:

```js
export function solve(c)       // the expected.json entry of the case, without its id
export function generate(seed) // a new case in the shape of cases.json, id `<family>-seed-<seed>`
export function play(c)        // { board, accepts: [template-shaped answers that are right] }
```

- `play(c)` is what the shell and the templates use. For our families `board` is `c.board` and `accepts` holds `solve(c).answer`, plus any other right answers. For gold families, whose cases have no board, `play` builds both.
- `generate(seed)` takes an unsigned 32-bit integer, uses a small seeded generator in the file (mulberry32), no `Math.random`, no dates. It never returns an unanswerable or trivial case. At least 60 distinct cases over seeds 0 to 199; 20 are enough for a `sort`, `place` or `connect` family over a fixed set of facts, and `family.json` `replay` says so.
- For a family over a fixed set of facts, the item texts live in a pool in `solve.js`. The oracle keeps its own table from item id to answer, written from the rules, not copied from `solve.js`.
- Numbers: integers where possible. Decimals are strings computed exactly (scaled BigInt or integer arithmetic; Python `Fraction` or `Decimal`).

`family.json`: `{ "family", "template", "rules": [...], "replay": "...", "view": {} }`. `view` stays `{}` until lead B's `docs/template-views.md` reaches this branch.

Python oracle: `python3 oracle/families/<family>.py` reads a cases file (`{"cases": [...]}`) on standard input and prints `{"family", "answers"}`. Standard library only, no reading of `solve.js` or `expected.json`. Written first, from the rules. Then `expected.json` is made by hand-checking its output: for each case the worker works the answer out from the rule before accepting it.

## 4. Gold families on the board

| Family | Board | Right answer |
|---|---|---|
| `cache-aside` | `order`: tiles `<op number>:<step>` for every step a read or update could take, shuffled, with labels such as "1. Read cache" | the steps of all operations in turn; both orders of the two write-through steps |
| `ttl-fresh` | `mark`: diagram client, cache, origin; ask who answers | `["cache"]` when fresh, `["origin"]` when stale |
| `lru-evict` | `mark`: one mark per distinct key, the access sequence shown from the case | every key that was pushed out at least once |
| `availability` | `dial`: one dial, 0.9 to 1 is too coarse for the answers, so four digit dials `d1` to `d4`, 0 to 9, for the first four decimals, rounded half up | the four digits; if rounding gives 1, the digits are 9, 9, 9, 9 and the ruling shows the exact value |

The gold cases and keys stay unchanged; `solve` returns the gold shape.

## 5. Order of work and workers

Per line, in the line's worktree `.worktrees/d-content-<line>` on `d/<line>`:
1. **Rules writer** (web): knowledge file, station files, design note. Lead reads the design note.
2. **Family writers** (two, each with its own families; the second in `.worktrees/d-content-<line>b`): oracle, cases, keys, `solve.js`, `family.json`; check tool green on their families.
3. **Fact reviewer** and **originality reviewer** (web, fresh), then one fix worker.
4. Lead: check tool on the whole line, commit, merge to `lead/d-content`, `MERGE READY`.

Lines: 4; then 1, 2, 3; 5, 6, 7; 8, 9, 10; 11, 12. At most five workers at once. Stations with `play: "rush-hour"` get rules, a card and a step naming the `build` family `rush-hour` with the station's tag; lead C writes the `build` cases. Tags: `rush-L03`, `rush-L05`, `rush-L06`, `rush-L07`, `rush-L09`; line 4 uses the gold tag.

## 6. Check tool

`node oracle/families/_check/check.mjs [--line L04] [--family lru-evict] [--seeds 200]`, no arguments for everything. It checks: shapes and limits of sections 2 and 3; rule ids, source ids and family names resolve; oracle equals `expected.json`; `solve` equals `expected.json`; oracle equals `solve` on the seeds; `generate` is repeatable and varied; `play` accepts the expected answer, and a changed answer is refused; pieces are among the 17. Prints one line per failure and a summary; exit code 1 on any failure.

## 7. Interpretations

| # | Unclear | Read as |
|---|---|---|
| I1 | The gold keys hold more than a template returns | `play(c).accepts` is the bridge; asked for as a contract amendment |
| I2 | `mark` has no order in the contract | compared as a set |
| I3 | `availability` keys have up to 16 decimals | the player sets four digits; the ruling shows the exact value |
