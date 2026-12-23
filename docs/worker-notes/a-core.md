# a-core notes

Status: done, with the open items below. Branch `a/core` holds `lead/a-shell` at cd9ee46 (merged by fast-forward, four times) plus uncommitted work.

## Files
- New: `game/src/{main,game,i18n,ga-adapter}.js`, `game/src/seq/station.js`, `game/src/ui/{dom,topbar,frame,play-host,stub-play,notice}.js`, `game/styles/{base,ui}.css`, `game/i18n/en.json`, `game/art/index.json`, `game/licences/{engine-MIT,game-anything-MIT}.txt` (copies of each project's LICENSE), `tests/a/{game,station}.test.mjs`.
- Rewritten: `game/index.html`.
- Deleted: the scaffold samples of plan section 3 (`shell.js`, `rules.js`, `scene.js`, `presentation.js`, `ga-kernel.js`, `sound.js`, `tutorial.*`, `shell.css`, `scene.css`, `data/`, `i18n/zh-CN.json`, `style-pack/`, `assets/style-flat-vector/`).

## Checks
- `node --check` passes on every new or changed JavaScript file.
- `node --test tests/a/game.test.mjs tests/a/station.test.mjs`: 5 pass.
- Browser, sample content (scratch copy of `/content/` plus a sample L04-S05), 390x844 and 1280x800: title, map, line, card, play, wrong ruling, Retry with a new case, right ruling, Next, reload keeps the tick, browser and bar Back, `__GA__.step` and `phase`. After the last merge only the 390x844 path through a right ruling and a replay was rechecked. No console errors.

## Choices to check
- CSP in `index.html` allows `style-src-attr 'unsafe-inline'`: `icons/pieces.js` colours icons with `setAttribute('style', …)`, which a strict `style-src` blocks (icons turn solid black).
- Each template's stylesheet is linked when the template loads (not `build`'s), so a missing file gives no 404. `board.css`, `play.css` and `build.css` are linked in `index.html`.
- The stub judges through `play/answer.js`. It gives one list, so a view with trays or flags is judged on its first tray only; a right answer there finishes the step. A view whose answer is not a list shows "Not judged yet" and saves nothing. `answer.js` is loaded by `import()`; if it fails, play shows the plain error with Back.
- Licence links are passed to Credits as DOM nodes in `licences[].text`; `credits.js` is unchanged.
- Hashes: line complete is `#/L04/done`; opening it directly goes to the map.
- Picture names asked for: `title`, `line-NN`, `conductor` (the last is my guess).

## Open
1. The card diagram does not fill its panel: the board draws in the top part and `--pale` shows below (worse at 1280x800). `ui.css` already pins `.sm-board` to the panel, so look at the sizing in `board/board.js`.
2. `play/build/index.js` has no `data-ga-action` attributes (by search), and `board.js` was not searched for them. `__GA__.legalActions()` sees only tagged controls, so journeys can't play a board until they are added.
3. `content.js` passes no `replay` export through. The play host takes `family.replay?.()` or `solve(c).frames`.
4. `build-content.mjs` drops a step's `first` from `index.json`; the store reads it from the station file.
5. Not tried in the browser: the `build` template, line complete, Progress and Credits inside the shell, the Menu, `__sm.finish` / `finishAll`, the update bar, offline. The 390 px map screenshot was taken but not looked at; the desktop map was not taken.
6. `stub-play.js` goes before lead A's last merge; the `mark` template is still missing.
7. `game/assets/manifest.json` came from the lead branch and was left alone.
8. `game/content/` was built only for trying and then removed. No `sw.js` was generated. The game needs `tools/build.mjs` before it runs.

## Left for a fresh worker: contract amendment 4
Arrived after the step cap. Amendment 4 was not merged or read here; the points below come from the lead's message and `docs/plan-a.md` section 6 has the text.

1. `level` for `pickCase` (1 when a finished station is reopened, else 0), passed on to `generate(seed, tag, level)`. Change `seq/pick.js`, `tests/a/pick.test.mjs` and `game.js` `play()`, where `extra.replay` already holds that flag.
2. Ruling after the template's replay: not done. `onSubmit` in `ui/play-host.js` still awaits `handle.replay?.(frames)` inline. Move it into one small function that goes straight to the ruling until `docs/template-views.md` names the signal.
3. Two required steps: already works (`game.js` `next`, covered by `tests/a/game.test.mjs`); not tried in the browser.
4. Card into board transition on Start: not done. It needs the card panel's box measured before the card view is destroyed (`main.js` `render`) and a transform on `.sm-ui-play-board` over `--t-move`; `base.css` already turns transitions off for reduced motion.
