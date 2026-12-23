# Plan, lead A (Shell)

Covers specs A0 to A3. Authority: `main-prompt.md`, `data/contract.md`, `docs/contract-amendments.md`, then this file.

## 1. Stack
- Plain browser ES modules, no framework, no bundler, no TypeScript. Node 24 for tools and tests (`node --test`). No new npm packages.
- "Typecheck" means `node --check <file>` on every changed `.js` and `.mjs` file, plus the unit tests of the changed files.
- Served folder: `systems-metro/game/`. Everything the game needs at run time lives under it. Relative URLs only, so it works at any base path.

## 2. Setup
- Lead worktree `.worktrees/a-shell`. A worker's worktree is `.worktrees/a-shell-<id>` on branch `a/<id>`, with the four links of amendment 1.
- Ports 4310 to 4329 belong to lead A: a worker uses the port its brief gives.
- `ga` commands run from the worktree root: `npx ga <command> systems-metro`.

## 3. Folder map (all under `systems-metro/`)

| Path | Holds |
|---|---|
| `game/index.html` | the one page: `<main id="app">`, stylesheets, `src/main.js` |
| `game/src/main.js` | starts the game: loads content, mounts views, registers the service worker |
| `game/src/game.js` | the store and the reducer (section 6) |
| `game/src/content.js` | loads `game/content/` at run time |
| `game/src/ga-adapter.js` | `window.__GA__` and the `?hook=1` test hook |
| `game/src/save.js` | device save |
| `game/src/i18n.js`, `game/i18n/en.json` | every string of the shell; Appendix B keys exactly as written |
| `game/src/seq/` | pure logic: `station.js` (steps and states), `transfer.js` (SM1 codes), `pick.js` (which case to play) |
| `game/src/world/` | title, metro map, line view, line complete |
| `game/src/card/` | station card, ruling panel |
| `game/src/ui/` | small DOM helper, top bar, framed picture, dialogs, credits, progress, update notice |
| `game/styles/` | `tokens.css`, `base.css`, `world.css`, `card.css`, `play.css`, `ui.css` |
| `game/art/` | owner images as they arrive |
| `game/content/` | generated copy of `/content/` and `data/curriculum.json`; never edited by hand |
| `tools/` | `build-content.mjs` (copy, check shapes, write `game/content/index.json`), `build-sw.mjs` (precache list and version) |
| `/tests/a/` | `*.test.mjs` unit tests of lead A's files (amendment 2) |

The template's sample files (`game/shell.js`, `rules.js`, `scene.js`, `presentation.js`, `ga-kernel.js`, `sound.js`, `tutorial.*`, `shell.css`, `scene.css`, `game/data/`, `game/i18n/zh-CN.json`, `game/style-pack/`, `game/assets/style-flat-vector/`, `agents/`) go away when `index.html` is replaced. `design/levels.json` is then rewritten for this game.

## 4. Conventions
- No text, figure, art, name or character of the previous game. Code only, renamed to this game's terms.
- Original work: `data/contract.md` section 9 binds every worker.
- Every visible string goes through `i18n.js`. Plain wording, sentence case. Button words under eight letters.
- Colours, sizes and motion only through `styles/tokens.css` variables. Line 4 and line 13 never carry light text; text on a line colour uses `--ink` unless its contrast with white is at least 4.5:1.
- Colour is never the only signal: a line always shows its number; station states differ by shape (ring, ring with dot, filled ring with a tick).
- Touch targets at least 44×44 px with 8 px between them. `:focus-visible` uses `--focus`. `prefers-reduced-motion` stops movement.
- No page scroll at 390×844 and 1280×800 on the title, map, card and play screens. The credits, sources and progress screens may scroll inside their own panel.
- No text over pictures. Pictures sit only in framed cards (`ui/frame.js`); a missing image is a plain `--concrete` rectangle with an empty `alt`, same size, no drawing in it. `frame(name)` tries `art/<name>.webp` then the grey shape.
- Back and Map controls are on every screen after the title. The browser's Back button works: the screen is in the URL hash (`#/map`, `#/L04`, `#/L04-S05`, `#/L04-S05/1`, `#/credits`, `#/progress`).
- Every control carries `data-ga-action="<id>"`. No worded choice menus in play.
- `localStorage` is touched only in `save.js`, always inside try/catch. Nothing in the shell calls the network except same-origin content and the source links the player opens (`target="_blank" rel="noopener noreferrer"`).
- Content strings are set with `textContent`, never `innerHTML`. Source links are used only when the URL starts with `https://`.

## 5. Data
- Save, key `systems-metro:v1`: `{ v: 1, done: ["L04-S05#0"], best: { "lru-evict": 1 }, seen: ["L04-S05"] }`. `best[family]` is an integer: the most attempts won in a row in that family, capped at 9. `done` and `seen` are sorted unions. Written after every finished step and every opened card. Unknown newer versions are never overwritten.
- Transfer code: `SM1-<base64url of canonical JSON, no padding>-<crc32, 8 lowercase hex>`; payload `{ v, done, best, seen }`. Merge: union of `done` and `seen`, highest `best`. Import shows counts, asks `progress.confirm`, then merges. A bad code shows `progress.bad` and changes nothing.
- Station states: `new` (not in `seen`), `seen`, `done` (every required step in `done`). A line is complete when all its stations are done.

## 6. Contracts inside the shell
```js
// game.js
createGame({ content, save, seed }) -> {
  state,                      // { screen, line, station, step, attempt, seed, case, outcome, justCompleted }
  act(id, payload?),          // open:map | line:<Lnn> | station:<id> | start | submit (payload = answer) | retry | next | back | open:credits | open:progress
  legal(),                    // [{ id, label }]
  subscribe(fn) -> stop, snapshot(), restore(s)
}
// screen: title | map | line | card | play | ruling | lineEnd | credits | progress
// outcome: { ok, rules: [rule], solution, notes }  set by submit

// content.js
loadContent(base) -> { curriculum, station(id), family(name) -> Promise<{ meta, cases, solve, generate, target?, judge? }>, rule(id), source(id), model }

// seq/pick.js
pickCase(family, tag, seed, attempt)     // attempt 0: a case of cases.json with that tag; later: generate(seed)

// world/map.js, world/line.js, world/title.js, world/line-end.js, card/card.js, card/ruling.js, ui/*.js
mountX(el, { game, content, t }) -> { update(state), destroy() }
// except: mountMap(el, { curriculum, states, suggested, onLine, t }), mountLine(el, { line, states, onStation, frame, t })
```
- Judging: `judge` of `game/src/play/answer.js` (lead B), as amendment 2 and `docs/template-views.md` section 1 say. The template draws its ask, facts and Run; the shell draws the ruling, Retry and Next, and calls `handle.reveal(expected)`.
- First play of a station: attempt 0 plays the step's `first` case when it names one, else a case of `cases.json` with the step's tag. A replay of a done station starts at attempt 1, so it is always generated.
- Seeds: `seed = hashSeed(base, stationId, step, attempt)`. `base` is `?seed=N` when given, else new at each start of a station. `generate(seed, tag)`; if the case has another tag, the next seed, up to 200, then a case of `cases.json`.
- The board, `answer.js` and the templates load by dynamic `import()`. While one is missing, the card shows an empty `--pale` panel and play uses the shell's own `ui/stub-play.js`, so no missing module stops the app. The stub goes before lead A's last merge.
- `states` is `{ [stationId]: 'new' | 'seen' | 'done' }`. A station without content is never `done`; its card says it isn't open yet.
- The shell sets `--line`, `--line-accent` (same value) and `--line-text` on the station root, draws `model.label` on every `build` screen and ruling, and links lead B's and lead C's stylesheets in `index.html`.
- On a screen change focus goes to the new screen's heading or first control; after Run to the ruling; after Retry to the board. Key handlers are scoped to their own view.
- When `save.isSaved()` is false or `save.issue()` is set, one plain line says progress isn't being saved; play goes on from the in-memory save. Import is refused then, with the reason.
- Test hook (`?hook=1`): `window.__sm = { state, jump(stationId, step), finish(), finishAll() }`, on a scratch save. `finish()` submits the expected answer: from `judge(...).expected`, or for `build` the first entry of `accepts(c)`.

- Amendment 4: a reopened, finished station passes `level` 1 to `generate(seed, tag, level)`; everything else passes 0. The ruling mounts only after the template says its replay ended; a family without `replay` goes straight to the ruling. A station can have two required steps: Next after the first ruling opens the second step.
- Card into board: the shell animates it. On Start it measures the card's diagram panel, mounts the template at full size, and moves the play area from the panel's box to its own with a transform over `--t-move`. The template needs to do nothing. With reduced motion it is replaced at once.

## 7. Map
- Two levels. **Map:** the whole network, all 13 lines and 114 rings, each line with its number and name; no station names. **Line view:** one line drawn large with every station's name, state and play kind; vertical on a phone, along a 45-degree-stepped line on desktop.
- Routes: `world/routes.js` holds waypoints per line id on a grid (own drawing, not traced from a real network); stations are spaced along the route by the count in `curriculum.json`. A line without a route gets a straight fallback, so nothing breaks if the data grows. Line 13 is the ring; lines 1 to 12 each touch it.
- Straight and 45-degree segments only. Two layouts, one for wide and one for tall screens.
- Keyboard: Tab reaches each line in order 1 to 13, Enter opens it; arrows move between stations in the line view.

## 8. Phone and offline
- `manifest.webmanifest`, icons cut from `icon.png`; until it arrives, plain grey squares.
- `sw.js` is generated: `build-sw.mjs` walks all of `game/` except `_dev*`, `_checks`, `.gitkeep` and `sw.js`, and hashes every listed file into the version. Precache with `cache: 'reload'`; answer only from the current version's cache; remove old caches on activate; a waiting version shows `update.ready` and takes over only on tap, then every open tab reloads once. No notice and no reload on the first install.
- Generated files (`game/content/`, `game/sw.js`) are committed, because the host runs no build. After each merge on `main` the dispatcher runs `node systems-metro/tools/build.mjs`, which runs both tools. Only the dispatcher commits them, on `main` (amendment 3); no lead branch adds or changes them. The output is byte-equal for the same input.

## 9. Order of work

| Wave | Worker | Goal | Owns |
|---|---|---|---|
| 1 | a-redteam | read-only review of this plan | `docs/red-team-a.md` |
| 1 | a-concept | one concept with the game-design skill | `systems-metro/design/concept.md` |
| 1 | a-save | transfer samples and keys, then save and transfer engine | `content/transfer-code.json`, `game/src/save.js`, `game/src/seq/transfer.js`, their tests |
| 1 | a-map | routes, map and line view as modules with a dev page | `game/src/world/{routes,geometry,map,line}.js`, `game/styles/world.css`, their tests |
| 1 | a-build | content build tool and content loader | `tools/build-content.mjs`, `game/src/content.js`, `game/src/seq/pick.js`, their tests |
| 2 | a-score | scores the concept (fresh worker) | scores in `design/concept.md` |
| 2 | a-core | page, store, all strings and routes, top bar, frame, play host, stub, adapter, hook; `ga.json` and `design/` files rewritten for this game; the sample removed | `index.html`, `ga.json`, `design/levels.json`, `env-card.md`, `game/i18n/`, `game/src/{main,game,i18n,ga-adapter}.js`, `game/src/seq/station.js`, `game/src/ui/`, `game/styles/{base,ui}.css` |
| 2 | a-card | title, station card, ruling, line complete as modules with a dev page | `game/src/card/`, `game/src/world/{title,line-end}.js`, `game/styles/card.css` |
| 2 | a-pwa | manifest, service worker tool, update notice module | `tools/{build-sw,build}.mjs`, `tools/sw.template.js`, `game/manifest.webmanifest`, `game/icons/`, `game/src/ui/update.js` |
| 2 | a-screens | progress screen and Credits as modules with a dev page | `game/src/ui/{progress,credits}.js`, `game/styles/screens.css` |
| gate | concept, then style, then greybox | the merged wave 2 is the style mock-up | |
| 3 | owner's changes, stubs removed, line 4 slice wired | | |

- Work before a gate may be redone after it; that is accepted for speed (D9, D10).
- A wave 2 module calls `t(key, fallback)` for strings; a-core puts every key in `en.json` at the merge.
- The greybox needs lead D's line 4 on `main`. Until then the fixture in `tests/a/fixtures/` made from the gold `lru-evict` files stands in.

## 10. Readings of unclear rules
1. `best` has no definition in the contract: section 5 defines it as a streak.
2. A station's step is `required: true` in every content example; a step with `required: false` doesn't hold back `done`.
3. The line opening card (with `line-NN.png`) is part of the line view, not a separate screen: a framed picture beside the line on desktop, a thin band above it on a phone.
4. "Suggested order" is the text `map.hint` plus a quiet marker on the first unfinished line.
5. Red-team (`docs/red-team-a.md`): findings 1 to 4 and 10 to 12 are settled by amendment 2 and `docs/template-views.md`; 5 to 9 and 13 to 21 and 23 are applied above; 22 is accepted as a risk (section 9).
