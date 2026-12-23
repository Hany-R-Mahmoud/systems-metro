# Build contract, version 1

Four leads build one game at the same time (U9, U10, U12). This file is what lets them work without waiting for each other. Every lead reads it first.

The dispatcher may amend this contract before the leads start. After they start, only the dispatcher changes it, and a change stops all four leads until each has confirmed it. A lead that needs a change asks the dispatcher and keeps working on tasks the change does not touch.

## 1. Who owns what

Paths are inside the game folder `systems-metro/` in the build folder, unless they start with `/`.

| Lead | Owns | First work |
|---|---|---|
| A, Shell | `game/index.html`, `game/src/main.js`, `game.js`, `ga-adapter.js`, `save.js`, `i18n.js`, `game/src/world/`, `game/src/card/`, `game/src/seq/`, `game/src/ui/`, `game/styles/`, manifest and service worker, `ga.json`, `requirements.json`, `design/` | Clarify files, the owner gates, `ga init --adopt`, the metro map, the station card, save and transfer |
| B, Board | `game/src/board/`, `game/src/play/` except `play/build/`, `game/src/icons/` | The diagram board, the piece icons, the play templates of section 4 |
| C, Simulator | `game/src/sim/`, `game/src/play/build/`, `/oracle/sim/` | The Build Under Load model, its oracle, the `build` template, the scenarios of line 13 |
| D, Content | `/content/`, `/oracle/families/` | Rules with sources, station cards, challenge families, cases and answer keys for lines 1 to 12 |

- A lead edits only what it owns. A file nobody owns belongs to lead A.
- Shared root files (`package.json`, `.gitignore`, `AGENTS.md`, `PROGRESS.md`, `REPORT.md`, `vercel.json`) are the dispatcher's. Each lead keeps its own `docs/progress-<a|b|c|d>.md` and `docs/briefs/<lead>-*.md`.
- When the engines are done, leads A, B and C take lines from lead D. The dispatcher assigns the lines; a line has one owner at a time.

## 2. Branches and merges

1. The dispatcher prepares the build folder, commits this contract on `main`, and makes one worktree and branch per lead: `lead/a-shell`, `lead/b-board`, `lead/c-sim`, `lead/d-content`.
2. Each lead runs in its worktree. Its workers get their own worktrees and branches under it. Workers never commit; the lead commits on their branches and merges into its own branch.
3. Only the dispatcher merges a lead branch into `main`. A lead asks for a merge with a note that ends `MERGE READY: <branch> <commit>`. The dispatcher merges, then tells the other leads to pull `main`.
4. A merge that conflicts goes back to the lead whose branch came second.
5. Full verification (`ga verify`, journeys) runs on `main` only, one run at a time, never in two worktrees at once.

## 3. Content shapes (lead D writes, everyone reads)

Content lives in `/content/` in the build folder. The package's `data/` is never edited; its gold files are copied into `/content/` unchanged as the first content.

### 3.1 Rules: `/content/knowledge/<line>.json`

Same shape as `data/knowledge-rules.json`: `ruleSources` and `rules`. Rule ids: the gold rules keep K1 to K12; line `Lnn` uses `K<nn>01` to `K<nn>99` (line 4 uses K401 to K499).

Every rule has:
- `statement` in the writer's own words;
- `sourceId` naming a source the writer opened and read in this run, with its `url`, and `section` naming the heading that supports the statement;
- `boundary`: `exact`, or `simplified` with the simplification said in the statement;
- `misconception`: one tempting wrong belief.

Allowed sources: standards (RFCs, W3C), official product documentation, peer-reviewed or widely cited papers, and engineering write-ups by the organisation that built the system. Not allowed: course sites, interview-preparation sites, summaries of other people's material, and anything from the repository named in `data/owner-words.md`.

### 3.2 Station: `/content/lines/<line>/<station>.json`

```json
{
  "id": "L04-S05",
  "card": {
    "points": ["3 to 6 short sentences, each one idea"],
    "diagram": { "nodes": [{ "id": "app", "piece": "service", "label": "App" }],
                 "links": [{ "from": "app", "to": "cache", "label": "read" }] },
    "rules": ["K6"]
  },
  "steps": [{ "family": "lru-evict", "tag": "lru-evict", "required": true }]
}
```

- `points`: the writer's own wording, at most 160 characters each. No sentence copied or closely reworded from any source.
- `diagram`: drawn by the board from this data. Designed from the rules, never traced from a picture in a source. `piece` is one of the pieces in section 5.
- `steps`: at least one family per station. A station with `play: "rush-hour"` in `curriculum.json` has one `build` family.

### 3.3 Family: `/content/families/<family>/`

| File | Holds |
|---|---|
| `family.json` | `family`, `template` (section 4), `rules`, `replay` (what a seed varies), `view` (how the template shows a case) |
| `cases.json` | Same shape as `data/cases/<family>.json` |
| `expected.json` | Same shape as `data/expected/<family>.json` |
| `solve.js` | ES module: `export function solve(c)` returns the answer for a case; `export function generate(seed)` returns a new case. Pure, no imports outside this folder, same output for the same input |
| `/oracle/families/<family>.py` | Python that reproduces `expected.json` from `cases.json` and agrees with `solve.js` on 200 seeds |

A family is reused across stations where the rule is the same. A new family needs a rule it alone decides.

### 3.4 Answers

- Booleans and integers compare exactly.
- Decimals are strings in plain notation (`"0.9989001"`). Engines compute with exact decimal or rational arithmetic, or compare with an absolute tolerance of 1e-9.
- Lists compare in order unless the answer says `"orderMatters": false`.
- Where the prompt and an answer key differ, the key wins.

## 4. Play templates (lead B builds, lead D targets)

A family names one template. The template shows the case on the board and returns the player's answer; the family's `solve` decides whether it is right.

| Template | The player does | Answer shape |
|---|---|---|
| `order` | Puts step tiles in sequence | list of step ids |
| `trace` | Moves the request token node by node along the diagram | list of node ids |
| `place` | Drags pieces into empty slots of a diagram | map slot to piece |
| `connect` | Draws links between nodes | list of `[from, to]` |
| `sort` | Drops items into bins | map item to bin |
| `mark` | Taps the nodes, keys or items that satisfy the ask | list of ids |
| `dial` | Sets steppers or sliders to numbers | map name to number |
| `build` | Composes a system from parts under targets (lead C) | the `build` object of section 6 |

Template module, one per folder under `game/src/play/<template>/`:

```js
export function mount(el, { family, view, case: c, onSubmit }) { /* returns { destroy() } */ }
```

`onSubmit(answer)` is called once per attempt. The shell (lead A) compares `answer` with `solve(c)` under section 3.4, shows the ruling from the family's `rules`, and saves the result. Every template works by pointer and by keyboard, at 390×844 and 1280×800, with touch targets of at least 44 px. No template asks the player to choose among worded buttons.

## 5. Board and pieces (lead B)

```js
export function mountBoard(el, { diagram, slots, interactive }) { /* returns { getState(), setState(s), destroy() } */ }
```

Pieces, drawn as SVG in code with the colour tokens: `client`, `dns`, `cdn`, `balancer`, `gateway`, `service`, `cache`, `database`, `replica`, `queue`, `worker`, `store`, `search`, `lock`, `clock`, `monitor`, `zone`. A new piece is added by lead B on request from another lead.

## 6. Build Under Load model

A simplified steady-state model for read traffic. The game shows the label "Simplified model" on every `build` screen and ruling. Reference implementation: `rush()` in `_writer/gen_gold.py`; keys in `data/expected/rush-hour.json`.

| Quantity | Rule | Value |
|---|---|---|
| Database read load | K9 | `rps × (1 − hitRatio)`; `hitRatio` is 0 without a cache |
| Application servers needed | K10 | `ceil(rps ÷ app.capacityRps)` |
| Database nodes needed | K10 | `ceil(dbReadRps ÷ db.capacityRps)` |
| Mean latency | K11 | `app.latencyMs + hitRatio × cache.latencyMs + (1 − hitRatio) × db.latencyMs` |
| Cost | K12 | `appServers × app.unitCost + dbNodes × db.unitCost + cache.unitCost` (cache only if present) |
| Availability | K7, K8 | `(1 − (1 − app.availability)^appServers) × (1 − (1 − db.availability)^dbNodes)` |
| Pass | K12 | capacity, latency, budget and availability all hold |

Boundaries, shown in the ruling where they matter: all database nodes serve reads; a failed cache is not counted in availability; failures are independent; no queueing delay.

Lead C may extend the model for later scenarios (writes, queues, zones). Each extension is a new K rule with the `systems-metro-model` source, a section here, cases with keys, and the Python oracle updated first.

## 7. Shell (lead A)

- Curriculum: `data/curriculum.json` is the map. Lines and stations are drawn from it as SVG; nothing about them is hard-coded.
- Station flow: card, then its steps in order. A step is done when the player's answer matches. A wrong answer shows the ruling and a retry with a new seed.
- Save: `localStorage` key `systems-metro:v1`, an object with at least `v`, `done` (step ids `L04-S05#0`), `best` (per family) and `seen` (cards opened). Saved after every finished step.
- Transfer code: the format of the previous game's `expected/transfer-code.json`, with the prefix changed to `SM1`. Lead A writes its samples and keys in `/content/transfer-code.json` before the engine.
- All lines are open from the start, with a suggested order (line 1 to line 13).

## 8. Colour tokens

| Token | Hex | Use |
|---|---|---|
| `--tile` | `#F7F5EF` | ground |
| `--ink` | `#14213D` | outlines, text |
| `--concrete` | `#8D99AE` | secondary |
| `--pale` | `#E5E7EB` | quiet panels |
| `--line-01` … `--line-13` | the `hex` of each line in `data/curriculum.json` | lines, accents |

Line 4 yellow and line 13 white never carry text; text on them uses `--ink`. Colour is never the only signal: every line also has its number and name. Fonts are open-licensed, shipped inside the build, and chosen at the style gate.

## 9. Originality (U7)

1. Nobody opens the repository named in `data/owner-words.md`, or its site, during this build.
2. Every sentence, diagram, title and list in the game is new work by this team.
3. Facts and techniques come from the allowed sources of section 3.1, each named in its rule.
4. No name, logo or look of any course, publisher or real transit system appears in the game.
5. A reviewer worker checks every line's cards against its sources for copied or closely reworded sentences before the line is merged.
