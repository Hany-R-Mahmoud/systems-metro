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
| `tests/d/check.mjs` | The check tool (section 6) |
| `docs/worker-notes/d-<line>-design.md` | Family designs of one line, written with its rules |
| `tests/d/answers/<family>.json` | Hand-written right and wrong answers (section 3) |
| `docs/reviews/` | Fact and originality reviews |

`<line>` is `L01` to `L12` in capitals everywhere. Family names are lower-case words with hyphens, unique across lines.

## 2. Rules and cards

1. Rule ids: line `Lnn` uses `K<nn>01` and up, two-digit line number without a leading zero for lines 1 to 9: line 4 is `K401`, line 12 is `K1201`. The shape is the gold file's: `id`, `kind` (`procedure`, `formula`, `fact`, `comparison` or `model`), `boundary`, `statement`, `misconception`, `sourceId`, `section`, `dependsOn`.
2. Every source is opened and read in this run. `version` is `read 2026-12-23` or the document's date. `section` is a heading that exists on the page. If no allowed source says it, the rule is not written, and the station gets a simpler rule a source does support.
3. Allowed sources: RFCs and W3C or WHATWG standards; official product documentation; peer-reviewed or widely cited papers; engineering write-ups by the organisation that built the system. Not allowed: course sites, interview-preparation sites, blogs that summarise others, Wikipedia, and the repository named in `data/owner-words.md` or its site. Nobody opens those two.
4. Statements, misconceptions and card points are our own wording. Read the source, close it, then write what it means for a learner. No sentence copied or closely reworded; no names, logos or examples of a course or publisher. Terms of art (cache-aside, quorum) are fine.
5. A card has 3 to 6 points, one idea each, at most 160 characters, plain English for an adult who is new to the topic. The first point says what the thing is for. A card shows the parts and the plain rule, with every rule the player needs to solve the board. It never gives the answer to the tempting case and has no coaching line such as "follow every read": the board brings the surprise and the ruling explains it (concept, section 4).
6. A card diagram uses the 17 pieces only (`client`, `dns`, `cdn`, `balancer`, `gateway`, `service`, `cache`, `database`, `replica`, `queue`, `worker`, `store`, `search`, `lock`, `clock`, `monitor`, `zone`), 2 to 7 nodes, labels of at most 14 characters, link labels of at most 16. It is designed from the rules, never traced from a source's picture. If a diagram sets `at` and has `zones`, keep a zone's nodes next to each other, so its frame takes in no other node.
7. A step may carry `first`, the case id that plays first (amendment 3). Set it when the first case in `cases.json` is a poor opener: the first case a player meets shows the rule plainly and is not the boundary.
8. `card.rules` lists every rule the card states. Each point is backed by a rule in that list.

## 3. Families

A family tests one decision. The player works it out from the case; never a memory quiz of worded options. Prefer cases with numbers, sequences, paths or states that a rule computes over fixed-fact sorting. Where a station is about classification, each item is a concrete situation and the rule decides its bin from a property the item states.

**Views are lead B's language.** `docs/template-views.md` says how a `view` shows a case and how `view.expect` turns the output of `solve(c)` into the template's answer. Its limits are binding; read the latest version, on `main` or on `lead/b-board`. Everything the player needs to decide is on the screen, through `facts`, `strips` or the diagram.

`cases.json`: `{ "family", "replay", "cases": [ { "id", "tag", "rules", "ask", ...inputs } ] }`. One tag per family, equal to the family name: a station that needs a different part of a topic gets its own family. `ask` is one short sentence that says what to do on the board. At least 8 cases, including the boundary and the tempting mistake; name those two in the case `id` or a `note`.

`expected.json`: `{ "family", "answers": [ { "id", "answer", "rule", ...detail } ] }`. `answer` has the template's shape, so `view.expect` can be left out. A case may carry a `board` object for values only the drawing needs; `view` binds to it. `rule` is the rule id that decides, or `rules` for several. `detail` is what a ruling would show (computed values, per-step states).

One case has one right answer. Where several would do, the ask narrows it: the smallest R, the smallest size, the weakest level that is enough.

A station's `play` decides its templates: `journey` uses `trace` or `order`; `workshop` uses `place`, `connect`, `sort`, `mark`, `order` or `dial`.

`solve.js` is an ES module, pure, no imports outside its folder:

```js
export function solve(c)       // the expected.json entry of the case, without its id
export function generate(seed, tag, level) // a new case in the shape of cases.json, id `<family>-seed-<seed>`; with tag, the case has that tag; level: see below
export function accepts(c)     // optional: other right answers, a list in the template's shape
```

- `generate(seed)` takes an unsigned 32-bit integer, uses a small seeded generator in the file (mulberry32), no `Math.random`, no dates. It never returns an unanswerable or trivial case, and a dial never starts on its answer. At least 60 distinct cases over seeds 0 to 199, counted with `id`, `note` and `ask` removed; 20 are enough for a family over a fixed set of facts, and `replay` says so with the word "fixed".
- `level` is 0 or missing for a retry, and 1 when the player reopens a finished station (amendment 4). At level 1 the case is harder than the station's first case: a limit changes as well as the values, or the boundary is in every case. The same seed gives the same case at each level. `family.json` has `levels`: one line that says what level 1 tightens, or `"same"`.
- A case `note` says what the case tests, never its answer.
- For a family over a fixed set of facts, the item texts live in a pool in `solve.js`. The oracle keeps its own table keyed on the exact item text, or decides from a property stated in the case, never on an item id. It is written from the rules, not copied from `solve.js`.
- Numbers: integers where possible. Decimals are strings computed exactly (scaled BigInt or integer arithmetic; Python `Fraction` or `Decimal`).

`family.json`: `{ "family", "template", "rules": [...], "replay": "...", "view": { ... } }`. The family writer writes the view.

Python oracle: `python3 oracle/families/<family>.py` reads a cases file (`{"cases": [...]}`) on standard input and prints `{"family", "answers"}`. Standard library only, no reading of `solve.js` or `expected.json`. Written first, from the rules. For each case the worker works the answer out from the rule by hand before the oracle's output becomes a key.

`tests/d/answers/<family>.json`: `{ "samples": [ { "case": "<case id>", "answer": <what the template returns>, "correct": true or false } ] }`, at least 2 right and 2 wrong answers, one of them the tempting mistake, written by hand. The check tool runs lead B's `judge` on them, which tests the view's mapping.

Stations that are hard to test, with the family idea to use: the last section of `docs/red-team-d.md`.

## 4. Gold families on the board

Use lead B's gold views in `docs/template-views.md` section 5 as they are. `solve` returns the gold shape. The gold cases and keys stay unchanged. Generated `cache-aside` cases have at most 5 operations and no write-through read that misses (no gold rule covers it).

## 5. Order of work and workers

Per line, in the line's worktree `.worktrees/d-content-<line>` on `d/<line>`:
1. **Rules writer** (web): knowledge file, station files, design note. Lead reads the design note.
2. The lead commits the rules on `d/<line>`. **Family writers** (two, each with its own families; the second in `.worktrees/d-content-<line>b` on `d/<line>b`, cut after that commit): oracle, cases, keys, `solve.js`, `family.json`; check tool green on their families.
3. **Fact reviewer** and **originality reviewer** (web, fresh), then one fix worker.
4. Lead: check tool on the whole line, commit, merge to `lead/d-content`, `MERGE READY`.

Lines: 4; then 1, 2, 3; 5, 6, 7; 8, 9, 10; 11, 12. At most five workers at once. Lead C writes every `rush-hour` station (L03-S09, L04-S09, L05-S09, L06-S09, L07-S09, L09-S09), card included: skip them (amendment 2).

## 6. Check tool

`node tests/d/check.mjs [--line L04] [--family lru-evict] [--seeds 200]`, no arguments for everything. It checks:
- shapes and limits of sections 2 and 3; rule ids, source ids and family names resolve; source ids are unique across files or identical; pieces are among the 17;
- for `--line`, every station of the line in `data/curriculum.json` has a file and at least one family that resolves, and each family's template fits the station's `play`;
- the oracle equals `expected.json` and `solve` equals `expected.json`, with the same set of case ids both ways;
- the oracle equals `solve` on the seeds; `generate` is repeatable and varied; a dial answer lies between `min` and `max`, on a step, and is not its `start`;
- with lead B's `systems-metro/game/src/play/answer.js` present: every view binds to every case and seed, and `judge` gives the stated verdict on the hand-written answers. Until it is merged here, this part prints `SKIPPED: views` and the line isn't ready to merge.

It prints one line per failure and a summary with counts. Exit code 1 on any failure or when nothing was checked. `rush-hour` stations, `rush-*` families and folders of `content/families/` that start with `_` are lead C's: skipped, but listed in the summary.

## 7. Interpretations and red-team

| # | Unclear | Read as |
|---|---|---|
| I1 | The gold keys hold more than a template returns | `view.expect` in lead B's `docs/template-views.md`. settled by amendment 2 |
| I3 | K129: a long poll gets through a proxy that holds responses | An interpretation of ours, not stated by RFC 6202; marked `simplified` and said in the rule. The fact reviewer checks that the source doesn't contradict it |
| I2 | Lead C's files in `content/` | settled by amendment 2, point 7 |

Red-team (`docs/red-team-d.md`): every finding applied, except that the gold oracles and the check tool stay with two workers, who were already running on separate files.

## 8. Cause steps (amendment 4)

A second step that gives an outcome and asks the player to cause it. It comes after the call step, as its own family named `<call family>-cause`, `required: true`, and is written after the line's call steps pass review. Style and worked examples: `systems-metro/design/concept.md` section 5. Views and replay: `docs/template-views.md` sections 8 and 9.

Only `workshop` stations get one: a cause step needs a dial, a tray or links, and a `journey` station plays `trace` and `order` only. That leaves out L01-S01, L03-S06 and L04-S07.

| Station | Cause step |
|---|---|
| L02-S04 | choose what is added or deleted so that page 2 misses or repeats a given row |
| L02-S08 | set bucket size and refill so that a burst passes and a flood does not |
| L03-S02 | set weights that give the asked shares within a weight total |
| L03-S03 | close connections so that the next request goes to a given server |
| L04-S04 | set a lifetime: few enough trips to the origin, no answer too old |
| L04-S05 | add reads so that a given key leaves |
| L04-S06 | add reads so that LRU and LFU drop the two given keys |
| L04-S08 | set the lock's wait limit: few enough database reads, no caller waits too long |
| L05-S02 | choose an index: few enough pages read, few enough extra writes |
| L06-S04 | place the range limits so that no shard is over its share |
| L06-S05 | place a new node on the ring: relieves the full node, moves few keys |
| L06-S06 | set read and write counts that overlap and survive a node loss |
| L07-S05 | choose when to save the offset: nothing skipped, few messages done twice |
| L07-S06 | set the limit that slows the sender: no overflow, no idle receiver |
| L08-S03 | add messages so that two concurrent events become ordered, a third stays apart |
| L08-S06 | set cluster size and votes: survives the asked failures, never two leaders |
| L09-S02 | set a timeout: cuts off no more than allowed, frees the caller in time |
| L09-S03 | set attempts and delays: outlasts the outage, stays under the call limit |
| L09-S04 | set the breaker's limit: opens in a real failure, not on a blip |
| L09-S05 | split the pool: the slow caller can't use it all, normal load still fits |
| L09-S07 | set the copies per stage: meets the target within a budget (`availability-cause`) |
| L10-S03 | set the target so that a given failure fits its budget and a bigger one does not |
| L10-S05 | set an alert's level and length: fires on the real incident, not on the blip |
| L10-S07 | set the scaling target: keeps up with the rise, stays under the machine limit |
| L11-S02 | set the hash's work: login fast enough, guessing slow enough |
| L11-S03 | set token lifetime: a revoked user is out in time, few enough renewals |
| L12-S08 | set instances kept warm: few enough cold starts, within the cost |

27 stations. One is dropped, and the count corrected here, when no rule of its line supports it.

**Case.** The call family's kind of inputs, plus `goal` (the outcome, as data), `limits` (what the player may set), and an `ask` that states the goal and the limits, at most 110 characters, and never the way to it. At least 6 cases.

**Exports.** `solve(c)`: `{ answer, rule or rules, ...detail }`, where `answer` is one right answer in the template's shape. `accepts(c)`: every right answer when there are 50 or fewer, else at least 3. `judge(c, answer)`: `{ correct, ...detail }`, where the detail says which part of the goal failed. A malformed or empty answer is wrong, never an exception. `generate(seed, tag, level)`: every case has at least one right answer, and at most a third of all possible answers are right. `replay(c, answer)` where a shelf or a board shows the outcome.

**Key.** An `expected.json` entry is `{ "id", "answer", "accepts", "belief": { "text", "answer" }, "extremes": [answers], "rule" }`. `belief.answer` is what a player with the tempting wrong belief would do; it is wrong. `extremes` holds the smallest and the largest allowed settings; in every case at least one of them is wrong, and over the family's cases neither always passes. Where one setting would win at its limit, the case adds a second limit.

**Oracle.** `oracle/families/<family>-cause.py` reads `{"cases": [...], "answers": [{"case": <index>, "answer": ...}]}` and prints `{"family", "answers", "verdicts": [true or false]}`: the keys of the cases, and its own verdict on every answer. It decides from the rules, without reading `solve.js`.

**Check tool.** For a family whose `solve.js` exports `judge`: oracle and `judge` agree on every `accepts` entry, the belief answer, the extremes and, where the case has 2000 possible answers or fewer, on all of them, for the cases and for the seeds at levels 0 and 1. `accepts` entries are right, `belief` is wrong, and the limits on extremes and on the share of right answers hold.

**Until lead B's code is on `main`,** `view.replay` stays out of `family.json`, because `check-view.mjs` rejects it. If it rejects `entry` in a strip as well, the family keeps `"view": null` and the check tool prints `PENDING: view`.
