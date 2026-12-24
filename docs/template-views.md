# Template views

For lead D, who writes the `view` object in each `family.json`, and lead A, who mounts templates and judges answers. Owner: lead B. Version 3, 2026-12-23, after contract amendment 4. Later versions only add fields.

New in version 3: the replay after Run (section 8), cause steps (section 9), the card that becomes the board (section 10), `entry` in strips, and one tray instead of two in the `lru-evict` example. Nothing from version 2 was removed. The code for these follows; until it is on `main`, a view that uses `replay` or `entry` binds and is judged, but these fields draw nothing.

## 1. How it fits together

1. `view` is plain JSON. It says how a template shows one case. Values starting with `$` are read from the case.
2. The template returns the player's answer in one fixed shape (section 3).
3. `view.expect` turns the output of `solve(c)` into that same shape. The shell judges by comparing the two.

`solve(c)` returns the case's `expected.json` entry without its `id`. For a new family the entry has `answer` in the template's shape; then `expect` can be left out, because its default is `"$solved.answer"`.

Lead A:

```js
import { judge } from './play/answer.js';
// family = the parsed family.json; module = the family's solve.js
const handle = mount(el, { family, view: family.view, case: c, async onSubmit(answer) {
  const result = judge({ family, module, case: c, answer });   // { correct, expected, parts, flags }
  const { ended } = await handle.replay(module.replay?.(c, answer));   // section 8; at once without frames
  if (!ended) return;                      // the template was destroyed while it played
  handle.reveal(result.expected, result);  // locks the board and marks what was right and wrong
  // now show the ruling
} });
```

`judge` decides in the order of contract amendment 2:
1. If the module exports `judge(c, answer)`, its result is returned as it is.
2. Otherwise the answer is right if it equals the bound `expect`, or any entry of the optional export `accepts(c)`. An `accepts` entry is a whole answer in the template's shape, `parts` and `flags` included; its lists may use `{ list, orderMatters }`. When an entry matches, `expected` is that entry.

`family.template` is required; nothing is guessed from the view's fields.

`mount` returns `{ destroy(), getAnswer(), setAnswer(answer), submit(), replay(frames), reveal(expected, result), lock() }`. `reveal` takes `expected` exactly as `judge` returns it. When the family's own `judge` gives no `expected`, `reveal` marks with `result.parts` and `result.flags` if they are there, and otherwise puts one tick or cross on the whole answer. `setAnswer` takes a player's answer; `plain(expected)` from `play/answer.js` turns one into the other. The template draws its own "Run" control and calls `onSubmit` once per attempt; the shell draws the ruling, "Retry" and "Next". A retry is a new `mount` with a new case.

The page links `src/board/board.css`, `src/play/play.css` and `src/play/<template>/<template>.css` for each template, and sets `--line` on the station root, as `styles/tokens.css` says. A static board on a card sets its own height from its layout, so its container only needs a width.

`el` needs a set height. A template fills it and never scrolls the page. It is designed for 390×844 and 1280×800 screens with the shell's header taken off: at least 358×620 on phone, 1000×600 on desktop.

## 2. The binding language

| Write | Get |
|---|---|
| `"$.accesses"` | the value at that path in the case, with its type kept |
| `"$solved.evicted"` | the value in the output of `solve(c)`; only inside `expect` |
| `"Room for {$.capacity} keys"` | text with values put in |
| `"$.x?"` | the value, or nothing if it is missing. Without `?`, a missing path is an error |
| `"$$5"` | the text `$5` |
| `{ "$each": "$.ops", "item": … }` | a list, one `item` per element. Inside: `$item`, `$item.steps`, `$index` (from 0), `$n` (from 1). `"as": "op"` renames `$item` to `$op` |
| `{ "$range": 3 }` | `[1, 2, 3]`; the number may be a path |
| `{ "$pick": "$.strategy", "from": { "cache-aside": "Cache-aside", "else": "Other" } }` | the entry whose key equals the value; keys for yes/no values are `"true"` and `"false"` |
| `{ "$unique": "$.accesses" }` | the list without repeats, in order of first appearance |
| `{ "$concat": [ …, … ] }` | several lists joined into one |
| `{ "$round": "$solved.availability", "decimals": 4 }` | a decimal string rounded half up, by exact text arithmetic |

There is no other logic. If a view needs more, put the derived value in the case (`generate` can add fields) or ask lead B.

## 3. Answer shapes

| Template | Core answer | Compared |
|---|---|---|
| `order` | list of tile ids | in order, unless `orderMatters` is false |
| `trace` | list of node ids, start included | in order |
| `place` | map slot id to tile id | exact |
| `connect` | list of `[from, to]` | as a set; direction ignored when `directed` is false |
| `sort` | map item id to bin id | exact |
| `mark` | list of ids | as a set, unless the part has `ordered: true` |
| `dial` | map dial id to number (decimal string when the dial has `decimals`) | integers exact, decimals within 1e-9 |

- A view with neither `parts` nor `flags` returns the core answer alone.
- A view with `parts` or `flags` returns `{ "parts": [core, …], "flags": { "<id>": true, "<other>": false } }`. With flags but no `parts`, `parts` holds one core answer. Every flag of the view is always there as true or false, in answers and in `expect`. `flags` is left out only when the view has none.
- Lists compared without order compare as multisets: the same items, each the same number of times.
- Inside `expect`, a list may be written `{ "list": "$solved.steps", "orderMatters": false }` to override how it is compared.

## 4. Fields every template reads

**One right answer.** Without `accepts`, exactly one answer is right, so the ask must pin it: "the smallest", "to the nearest 10". Where several answers are right (any read and write quorum that overlaps, a fan-out in any order), either pin the ask or export `accepts(c)`.

| Field | Shape | Notes |
|---|---|---|
| `ask` | text | Default `"$.ask"`. At most 110 characters |
| `facts` | `[{ "label", "value" }]` | Up to 6 short facts from the case |
| `strips` | `[{ "label", "items": [{ "label", "sub", "entry" }] }]` | A sequence shown in order, such as key accesses. Up to 2 strips of 12. An item is either text (`label`) or an open place (`entry`, section 9) |
| `replay` | `{ "strip", "room", "label", "ends", "named" }` | How the replay is drawn (section 8) |
| `diagram` | as in contract section 3.2, plus section 6 below | Needed by `trace`, `place`, `connect`; optional elsewhere |
| `flags` | `[{ "id", "label", "piece", "start" }]` | Up to 3 switches the player turns on or off beside the main move. `start` defaults to false |
| `parts` | list, see `order`, `trace`, `mark`, `sort` | Up to 6. The player moves between them on a row of numbered stops |
| `expect` | see section 1 | |

`piece` is required on every node that is not a slot. On tiles, items, bins, dials and flags it is optional; without it no icon is drawn.

Phone fit: at most two of these three may be long in one view: `facts` over 3, `strips` over one, `parts` over 3. `check-view` enforces it. The tray scrolls inside itself if it must; the page never does.

Labels: at most 18 characters on nodes and tiles, 24 on bins and dials. A label over 12 characters is allowed only on a diagram of 6 nodes or fewer. Ids: letters, digits and hyphens, unique in their list.

## 5. The templates

### `order`: put step tiles in sequence

| Field | Shape |
|---|---|
| `tiles` | `[{ "id", "label", "piece" }]`, 3 to 8. Tiles that don't belong are allowed: leave them unused |
| `parts` | optional `[{ "label", "tiles" }]`; each part has its own sequence, and its own `tiles` if given |
| `repeat` | `true` lets one tile be used more than once. Default false |

Gold example, `cache-aside`:

```json
{
  "facts": [
    { "label": "Strategy", "value": { "$pick": "$.strategy", "from": { "cache-aside": "Cache-aside", "write-through": "Write-through" } } },
    { "label": "Cached at start", "value": { "$pick": "$.cachedAtStart", "from": { "true": "Yes", "false": "No" } } }
  ],
  "tiles": [
    { "id": "read-cache", "label": "Read cache", "piece": "cache" },
    { "id": "read-store", "label": "Read store", "piece": "database" },
    { "id": "add-to-cache", "label": "Add to cache", "piece": "cache" },
    { "id": "write-store", "label": "Write store", "piece": "database" },
    { "id": "invalidate-cache", "label": "Drop from cache", "piece": "cache" },
    { "id": "write-cache", "label": "Write cache", "piece": "cache" },
    { "id": "return", "label": "Return item", "piece": "client" }
  ],
  "parts": { "$each": "$.ops", "item": { "label": { "$pick": "$item", "from": { "read": "Read", "update": "Update" } } } },
  "flags": [{ "id": "cachedAtEnd", "label": "Cached at the end", "piece": "cache" }],
  "expect": {
    "parts": { "$each": "$solved.ops", "item": { "list": "$item.steps", "orderMatters": "$item.orderMatters?" } },
    "flags": { "cachedAtEnd": "$solved.cachedAtEnd" }
  }
}
```

### `trace`: move the request node by node

| Field | Shape |
|---|---|
| `diagram` | nodes and links. The token moves along a link either way, unless the link has `"oneWay": true` |
| `start` | node id where the token stands. It is the first id of the answer |
| `parts` | optional `[{ "label", "start" }]` for several journeys on one diagram |

```json
{
  "diagram": {
    "nodes": [{ "id": "app", "piece": "service", "label": "App" }, { "id": "cache", "piece": "cache", "label": "Cache" }, { "id": "store", "piece": "database", "label": "Store" }],
    "links": [{ "from": "app", "to": "cache" }, { "from": "app", "to": "store" }]
  },
  "start": "app",
  "expect": "$solved.path"
}
```

A read miss answers `["app", "cache", "app", "store", "app", "cache", "app"]`.

### `place`: put pieces into empty slots

| Field | Shape |
|---|---|
| `diagram` | nodes; an empty slot is a node with `"slot": true` and no `piece`. Its `label` is optional |
| `tiles` | `[{ "id", "piece", "label", "count" }]`, 2 to 8. `id` defaults to `piece`; `count` defaults to 1. Extra tiles are allowed |

```json
{
  "diagram": {
    "nodes": [{ "id": "user", "piece": "client", "label": "User" }, { "id": "s1", "slot": true }, { "id": "app", "piece": "service", "label": "App" }, { "id": "s2", "slot": true }],
    "links": [{ "from": "user", "to": "s1" }, { "from": "s1", "to": "app" }, { "from": "app", "to": "s2" }]
  },
  "tiles": [{ "piece": "cdn", "label": "CDN" }, { "piece": "cache", "label": "Cache" }, { "piece": "queue", "label": "Queue" }],
  "expect": "$solved.slots"
}
```

### `connect`: draw links between nodes

| Field | Shape |
|---|---|
| `diagram` | nodes, and any `links` that are already there and fixed |
| `directed` | `false` ignores direction. Default true |
| `max` | most links the player may draw; optional |

```json
{ "diagram": { "nodes": "$.nodes", "links": [] }, "directed": true, "expect": "$solved.links" }
```

### `sort`: drop items into bins

| Field | Shape |
|---|---|
| `bins` | `[{ "id", "label", "piece" }]`, 2 to 5 |
| `items` | `[{ "id", "label", "piece" }]`, 3 to 8 |
| `parts` | optional `[{ "label", "items" }]`: the same bins, sorted once per part (before and after a change, for example) |

```json
{
  "bins": [{ "id": "safe", "label": "Safe to repeat" }, { "id": "unsafe", "label": "Not safe" }],
  "items": { "$each": "$.requests", "item": { "id": "$item.id", "label": "$item.method" } },
  "expect": "$solved.bins"
}
```

### `mark`: tap what satisfies the ask

| Field | Shape |
|---|---|
| `items` | `[{ "id", "label", "piece" }]`, 1 to 12, shown as tiles. Leave out to tap nodes of the `diagram` |
| `pickable` | node ids that can be tapped, when `items` is left out. Default: all |
| `max` | most marks. With 1, a new tap moves the mark |
| `total` | optional, with two trays or more: the most marks in all trays together. A whole number of 1 or more, or a binding such as `"$.limits.saves"` |
| `parts` | optional `[{ "label", "ordered", "repeat", "max" }]`, each a tray filled from the same `items`. `ordered` keeps and compares the order; `repeat` allows an item twice |

An empty answer is allowed.

A tray with `ordered` and a `max` is drawn as a row of `max` numbered slots. A tray without a `max` always has one open slot at its end, so the number of slots gives nothing away.

With `total`, the trays share one limit. A part's own `max` still works and the tighter limit wins. While the shared limit is the tighter one (or ties), a tray's counter reads "1 of 2 in all", counting all trays, and it shows as many free places as are left in all. At the limit every tray is full. Taking a mark out frees all trays, and a mark can still move to another tray. For one tray, use `max`.

```json
"total": "$.limits.saves",
"parts": [{ "label": "Commit before its work" }, { "label": "Commit after its work" }]
```

Gold example, `lru-evict`, as the approved concept plays it: one row, one question. The answer is `{ "parts": [["B"]] }`.

```json
{
  "ask": "Which keys leave, in order?",
  "facts": [{ "label": "Room for", "value": "{$.capacity} keys" }],
  "strips": [{ "label": "Reads, first to last", "items": { "$each": "$.accesses", "item": { "label": "$item" } } }],
  "items": { "$each": { "$unique": "$.accesses" }, "item": { "id": "$item", "label": "$item" } },
  "parts": [{ "label": "Leaves", "ordered": true, "repeat": true }],
  "replay": { "room": "$.capacity", "label": "Cache", "ends": ["Leaves next", "Just read"] },
  "expect": { "parts": ["$solved.evicted"] }
}
```

Gold example, `ttl-fresh`, on a diagram:

```json
{
  "ask": "Tap the first part that may answer without asking further on.",
  "facts": [
    { "label": "Fresh for", "value": "{$.freshnessLifetimeSeconds} s" },
    { "label": "Age now", "value": "{$.currentAgeSeconds} s" }
  ],
  "diagram": {
    "nodes": [{ "id": "client", "piece": "client", "label": "Client" }, { "id": "cache", "piece": "cache", "label": "Cache" }, { "id": "origin", "piece": "service", "label": "Origin" }],
    "links": [{ "from": "client", "to": "cache" }, { "from": "cache", "to": "origin" }]
  },
  "pickable": ["cache", "origin"],
  "max": 1,
  "expect": { "$pick": "$solved.fresh", "from": { "true": ["cache"], "false": ["origin"] } }
}
```

### `dial`: set numbers

| Field | Shape |
|---|---|
| `dials` | `[{ "id", "label", "min", "max", "step", "start", "unit", "decimals", "piece", "rule" }]`, 1 to 6. `rule`, optional: the rule this number is about. After a wrong answer the rules of the wrong dials are shown first |
| `total` | `{ "limit": number }`, optional. Whole-number dials only. Shows the live sum of all dials, "3 of 4 in all", says it to a screen reader, and adds "over the limit" past it. It never blocks a higher sum |

- Without `decimals`: a stepper with a slider over whole numbers from `min` to `max` by `step` (default 1). The answer is an integer.
- With `decimals` (1 to 6, at most 7 digits in all): one wheel per digit, kept between `min` and `max`. The answer is a decimal string with exactly that many decimals. Round the expected value the same way with `$round`, and say so in the label or the ask. A wheel arrow turns its own digit only: it is disabled at 9 or 0, and when the turn would pass `min` or `max`. So every value the player needs must be reachable one digit at a time (with `min` 0.95 and `max` 1.00, only the End key reaches 1.00).
- `start` defaults to `min`. It must not equal the answer: a case that would is one to avoid in `generate`.

- Rounding must not cross a limit that a flag asks about: with a target of 0.999, 0.99896 would show as 0.9990 and still miss it. `generate` avoids such cases.

`total` for the two cause steps that limit a sum:

- `weight-share-cause`: `"total": { "limit": "$.limit" }`
- `least-conn-cause`: `"total": { "limit": "$.budget" }`

Gold example, `availability`:

```json
{
  "ask": "Set the availability of the whole system to 4 places. Does it meet the target?",
  "facts": [{ "label": "Target", "value": "$.target" }],
  "diagram": {
    "nodes": { "$each": "$.stages", "item": { "id": "stage-{$n}", "piece": "service", "label": "{$item.availability}", "count": "$item.copies" } },
    "chain": true
  },
  "dials": [{ "id": "availability", "label": "Availability", "min": 0, "max": 1, "decimals": 4 }],
  "flags": [{ "id": "meetsTarget", "label": "Meets the target", "piece": "monitor" }],
  "expect": {
    "parts": [{ "availability": { "$round": "$solved.availability", "decimals": 4 } }],
    "flags": { "meetsTarget": "$solved.meetsTarget" }
  }
}
```

## 6. Diagram fields beyond the contract

All optional. A diagram in the contract's plain shape works as it is, on cards too.

| Field | On | Meaning |
|---|---|---|
| `at` | node | `[column, row]` on a grid from `[0, 0]`. Give it to every node or to none. Without it the board lays nodes out from the links, left to right |
| `count` | node | copies, drawn as a stack with `×3` |
| `slot` | node | an empty slot (`place`) |
| `tag` | node | a short value under the label, at most 10 characters |
| `oneWay` | link | the token can't go back along it |
| `dashed` | link | asynchronous or secondary |
| `both` | link | arrowheads at both ends |
| `chain` | diagram | `true` joins nodes in list order; use it when nodes come from `$each` |
| `zones` | diagram | `[{ "id", "label", "nodes": ["a", "b"] }]`, a frame around nodes |

At most 9 nodes, so labels stay readable at 390 px. In a tall space the board turns the layout, so left to right becomes top to bottom.

Pieces: `client`, `dns`, `cdn`, `balancer`, `gateway`, `service`, `cache`, `database`, `replica`, `queue`, `worker`, `store`, `search`, `lock`, `clock`, `monitor`, `zone`.

## 7. Check a view

`node tests/b/check-view.mjs content/families/<family>` binds the view to every case, checks fields, ids, limits and label lengths, and compares the shape of `expect` with what the template can return. It prints one line per problem and exits 1 if there is any. Given a station file (`content/lines/<line>/<station>.json`), it checks the card's diagram.

A family whose `solve.js` exports `judge` needs no `expect`. For it the checker looks at each `accepts(c)` entry instead: the shape must fit the template and `judge` must call it right. If the family exports `replay`, the checker also runs it on the expected answer, or the first `accepts(c)` entry, and checks the frames against section 8.

## 8. Replay after Run

`replay(c, answer)` in `solve.js` returns a list of frames, 1 to 14. It gets the player's answer in the template's shape. It must work for any answer the template can return, an empty one included.

| Frame field | Shape | Meaning |
|---|---|---|
| `at` | whole number from 0, or left out | The place in the strip that lights up. Open places count, also when the player left them empty; make no frame for an empty one |
| `holds` | list of ids, or left out | What is held after this frame, from the end that leaves next to the safe end. An id of `items` shows that item's label and piece; any other id shows as it is |
| `leaves` | list of ids, or left out | What dropped out in this frame. Left out, it is worked out from `holds` and the frame before |
| `board` | part of a board state, or left out | For a view with a `diagram`: `token`, `path`, `badges`, `load`, `off`, `lost`, `counts`, `marks`, `links`, `drop`, as in the board table below. Keys left out keep their last value; only a `token` that the last frame leaves out goes away |
| `room` | whole number from 1 to `view.replay.room`, first frame only | How many slots the shelf has in this replay, such as the player's own limit. No frame may hold more |
| `note` | text, at most 60 characters | What happened, such as "C is new: B leaves" |

Every frame has a `note` and at least one of `holds` and `board`.

| `view.replay` field | Shape | Meaning |
|---|---|---|
| `strip` | number | Which strip `at` counts in. Default 0 |
| `room` | number | How many slots the shelf has. Needed with `holds` |
| `label` | text | The shelf's name, such as "Cache" |
| `ends` | `[text, text]` | Names of the two ends of the shelf |
| `out` | text, at most 24 characters | The heading over what left. Default "Taken out" |
| `named` | id | The item the ask names, for a cause step. What leaves drops out beside it. Without it, the first thing that leaves drops out beside the player's first entry in the first ordered tray, the second beside the second, and so on |

Example frames for `lru-evict`, room for 2, reads A, B, A, C:

```json
[
  { "at": 0, "holds": ["A"], "note": "A is new: it is loaded" },
  { "at": 1, "holds": ["A", "B"], "note": "B is new: it is loaded" },
  { "at": 2, "holds": ["B", "A"], "note": "A is read again" },
  { "at": 3, "holds": ["A", "C"], "note": "C is new: B leaves" }
]
```

| Board key | Shape | Meaning |
|---|---|---|
| `token` | node id | where the request stands |
| `path` | list of node ids | the walk so far |
| `badges` | `{ id: text }` | a short live value on a node |
| `load` | `{ id: number }` | fill bar; above 1 is overload |
| `off` | list of node or zone ids | failed |
| `lost` | `{ id: number }` | copies that are down |
| `counts` | `{ id: number }` | copies |
| `settings` | list of node ids | nodes whose count is a setting of the part, not copies: shown without "×", read as "set to 600". Template `build` sets it from `setting` on a part |
| `marks` | `{ id: "right" or "wrong" or "missed" }` | tick, cross, dashed ring |
| `links` | list of `[from, to]` node ids | drawn like the player's own links. In `connect` they replace the player's links from that frame on |
| `drop` | list of `[from, to]` node ids | the diagram's own links that are not drawn from that frame on. Each pair must be a link of the diagram, written the same way round |

Example, where D joins between A and B and the diagram's A to B link goes: `{ "board": { "token": "d", "links": [["a", "d"], ["d", "b"]], "drop": [["a", "b"]], "badges": { "d": "at 29" } }, "note": "D joins at 29, between A and B" }`

What the player sees. The player steps the replay; no picture moves on by itself, with or without reduced motion.

1. Run locks the answer. The shelf or the board takes the play area; the strip stays above it. The first picture shows at once. Beside its note a count says which picture it is, "3 of 11"; the live region says the count and the note once per picture.
2. The main button reads "Next picture", with "Skip" beside it. It has the keyboard focus and keeps it through all pictures. On the last picture it reads "Next" in the same place and "Skip" goes away ("Back to the answer" in a later showing, rule 6).
3. A tile that comes or goes still moves, and a full shelf still holds for a moment before something is pushed out. A press during that hold only brings the picture. A press within 350 ms of a picture coming up only finishes its movement, so a double press never passes a picture unseen. A later press finishes any movement and shows the next picture.
4. With reduced motion there is no animation: a still table lists every frame with its place in the strip, what is held and the note. Its one control is "Next" ("Back to the answer" in a later showing).
5. When the replay ends by "Next" or "Skip", one line stays above the template while the player reads the ruling: the shelf's label and what it held at the end, then the last note, such as "Buffer at the end: M7, M8. Idle: nothing to work, M9 still waits". Without a shelf it is the last note alone. The live region does not repeat it.
6. Beside that line stands "See it again". It plays the same frames in the template's place (or shows the still table) while the ruling stays up. The ruling's own Next is then on screen too, so the replay's closing button, on the last picture and under the still table, reads "Back to the answer" with the action `back`. "Back to the answer" or "Skip" brings back the marked view as it was, with the focus on "See it again". It can be used any number of times and tells the shell nothing: no second verdict, no second answer. A view without a replay has neither the line nor the button.
7. A replay with a board draws the arrangement the template's board has on screen (the same columns and rows). It chooses its own only where its box is too small for that one.
8. On a phone (700 px wide or less) the question and the facts fold away while a replay plays, so that the picture, its caption and the buttons are on screen together. They come back when it ends, and a screen reader has them all the while. A strip stays, without its name, in one or two rows, only when the replay lights places in it (the still table has its "At" column instead). `tests/b/replay-shell.check.mjs` checks this in the game's own shell. In a later showing the ruling sheet also takes room; the shell has to cut it to its title line while the replay plays.

| Action name (`data-ga-action`) | Button | When it is there |
|---|---|---|
| `step` | "Next picture" | During a replay with motion, on every picture but the last |
| `skip` | "Skip" | Beside `step` |
| `next` | "Next" | First showing: on the last picture, and under the still table |
| `back` | "Back to the answer" | The same two places in a later showing. `next` is then the ruling's own button alone |
| `replay` | "See it again" | After a replay ended, while the line stays; hidden while the replay plays again |

The signal for the shell: `handle.replay(frames)` returns a promise.

| It resolves with | When |
|---|---|
| `{ ended: true, skipped: false }` | The player pressed "Next", on the last frame or under the still table. Also at once when `frames` is missing or empty |
| `{ ended: true, skipped: true }` | The player pressed Skip |
| `{ ended: false, skipped: false }` | `destroy()` ran first. Show no ruling |

It resolves once, after the first showing. It never rejects because of the player. A bad frame throws at once, naming the family, the case and the frame.

## 9. Cause steps

A cause step gives the outcome and asks the player to cause it (contract amendment 4). It is an ordinary family with its own `judge(c, answer)` and `accepts(c)`. No new template is needed:

- **Entries the player adds to a sequence** (reads, requests, retries): `mark`, with a part that has `ordered`, `repeat` and a `max`. In the strip, an item `{ "entry": 0 }` is an open place that shows the first thing in the first tray as soon as it is there; `{ "entry": 1 }` shows the second. `"part"` names another tray by its number from 0.
- **A setting** (a timeout, a count, a limit): `dial`.
- **A change to a drawing**: `place` or `connect`.

Example, `lru-evict-cause`: three slots, reads A, B, C, up to two reads of the player's own, then D. Right answers are `{ "parts": [["A"]] }` and the same with A A, A C and C A.

```json
{
  "ask": "Add up to {$.add} reads so that {$.target} leaves.",
  "facts": [{ "label": "Room for", "value": "{$.capacity} keys" }],
  "strips": [{
    "label": "Reads, first to last",
    "items": { "$concat": [
      { "$each": "$.before", "item": { "label": "$item" } },
      { "$each": { "$range": "$.add" }, "item": { "entry": "$index" } },
      { "$each": "$.after", "item": { "label": "$item" } }
    ] }
  }],
  "items": { "$each": { "$unique": "$.before" }, "item": { "id": "$item", "label": "$item" } },
  "parts": [{ "label": "Your reads", "ordered": true, "repeat": true, "max": "$.add" }],
  "replay": { "room": "$.capacity", "label": "Cache", "ends": ["Leaves next", "Just read"], "named": "$.target" }
}
```

Its case holds `capacity`, `before`, `add`, `after` and `target`. In `replay`, `at` for the player's second read is `before.length + 1`, and the first read of `after` is at `before.length + add`, whether or not the player used every place.

The family's `judge` returns `{ correct }`, and may add `expected`, `parts` or `flags` in the template's shape for `reveal`. Give `expected` only if showing one right answer is wanted: the retry has a new case, so it doesn't give that one away.

## 10. From card to board

The card draws its diagram with `mountBoard` and `interactive: false`. On Start it becomes the play board. Lead A's shell does this; templates and views need no field for it.

1. The shell measures the card's diagram panel.
2. It mounts the template at its full size.
3. It moves the play area from the panel's box to its own with a CSS transform, in about 260 ms. With reduced motion it swaps at once.

What every template keeps to for this:
- `mount` draws its first frame at once and at the final size. It has no entry animation of its own.
- Code that runs inside `mount` measures with layout sizes (`clientWidth`, `offsetWidth`), never with `getBoundingClientRect`, because the area is scaled at that moment. Code that runs later, on a press or a drag, may use either.

For lead D: use the same node ids, pieces and labels in a station's card and in its steps wherever the same part is meant, so the player sees one drawing.
