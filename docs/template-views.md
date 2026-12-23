# Template views

For lead D, who writes the `view` object in each `family.json`, and lead A, who mounts templates and judges answers. Owner: lead B. Version 1, 2026-12-23. Later versions only add fields.

## 1. How it fits together

1. `view` is plain JSON. It says how a template shows one case. Values starting with `$` are read from the case.
2. The template returns the player's answer in one fixed shape (section 3).
3. `view.expect` turns the output of `solve(c)` into that same shape. The shell judges by comparing the two.

`solve(c)` keeps the shape of `expected.json`. It never has to match a template. For a new family the shortest way is to let `solve` return `{ "answer": <template answer> }`; then `expect` can be left out, because its default is `"$solved.answer"`.

Lead A:

```js
import { judge } from './play/answer.js';
const handle = mount(el, { family, view, case: c, onSubmit(answer) {
  const { correct, expected } = judge({ view, case: c, solved: solve(c), answer });
  handle.reveal(expected);   // locks the board and marks what was right and wrong
} });
```

`mount` returns `{ destroy(), getAnswer(), setAnswer(answer), submit(), reveal(expected), lock() }`. `judge` returns `{ correct, expected, parts, flags }`. `family` may be the family name or the whole `family.json`. The template draws its own "Run" control and calls `onSubmit` once per attempt; the shell draws the ruling, "Retry" and "Next". A retry is a new `mount` with a new case.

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
- A view with `parts` or `flags` returns `{ "parts": [core, …], "flags": { "<id>": true } }`. With flags but no `parts`, `parts` holds one core answer. `flags` is left out when the view has none.
- Inside `expect`, a list may be written `{ "list": "$solved.steps", "orderMatters": false }` to override how it is compared.

## 4. Fields every template reads

| Field | Shape | Notes |
|---|---|---|
| `ask` | text | Default `"$.ask"`. At most 110 characters |
| `facts` | `[{ "label", "value" }]` | Up to 6 short facts from the case |
| `strips` | `[{ "label", "items": [{ "label", "sub" }] }]` | A sequence shown in order, such as key accesses. Up to 2 strips of 12 |
| `diagram` | as in contract section 3.2, plus section 6 below | Needed by `trace`, `place`, `connect`; optional elsewhere |
| `flags` | `[{ "id", "label", "piece", "start" }]` | Up to 3 switches the player turns on or off beside the main move. `start` defaults to false |
| `parts` | list, see `order`, `trace`, `mark` | Up to 6. The player moves between them on a row of numbered stops |
| `expect` | see section 1 | |

Labels: at most 18 characters on nodes and tiles, 24 on bins and dials. Ids: letters, digits and hyphens, unique in their list.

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
| `bins` | `[{ "id", "label", "piece" }]`, 2 to 4 |
| `items` | `[{ "id", "label", "piece" }]`, 3 to 8 |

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
| `items` | `[{ "id", "label", "piece" }]`, 2 to 12, shown as tiles. Leave out to tap nodes of the `diagram` |
| `pickable` | node ids that can be tapped, when `items` is left out. Default: all |
| `max` | most marks. With 1, a new tap moves the mark |
| `parts` | optional `[{ "label", "ordered", "repeat", "max" }]`, each a tray filled from the same `items`. `ordered` keeps and compares the order; `repeat` allows an item twice |

An empty answer is allowed.

Gold example, `lru-evict`:

```json
{
  "facts": [{ "label": "Room for", "value": "{$.capacity} keys" }],
  "strips": [{ "label": "Reads, first to last", "items": { "$each": "$.accesses", "item": { "label": "$item" } } }],
  "items": { "$each": { "$unique": "$.accesses" }, "item": { "id": "$item", "label": "$item" } },
  "parts": [
    { "label": "Leaves, in order", "ordered": true, "repeat": true },
    { "label": "Stays" }
  ],
  "expect": { "parts": ["$solved.evicted", "$solved.leastToMostRecent"] }
}
```

Gold example, `ttl-fresh`, on a diagram:

```json
{
  "ask": "Tap the part that can answer this request.",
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
| `dials` | `[{ "id", "label", "min", "max", "step", "start", "unit", "decimals", "piece" }]`, 1 to 4 |

- Without `decimals`: a stepper with a slider over whole numbers from `min` to `max` by `step` (default 1). The answer is an integer.
- With `decimals` (1 to 6): one wheel per digit. The answer is a decimal string with exactly that many decimals. Round the expected value the same way with `$round`, and say so in the label or the ask.
- `start` defaults to `min`. It must not equal the answer: a case that would is one to avoid in `generate`.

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

`node systems-metro/game/src/play/_checks/check-view.mjs content/families/<family>` binds the view to every case, checks fields, ids, limits and label lengths, and compares the shape of `expect` with what the template can return. It prints one line per problem and exits 1 if there is any.
