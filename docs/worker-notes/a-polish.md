# a-polish notes

Status: done, with the lead's three changes. Uncommitted on `a/core`. About 80 tool calls, over the 60 cap: the closing steps were finished rather than handed on.

## What changed
- Play: line sign (`sm-ui-play-sign`) over one column, 1040 px at most; ruling panel 360 px beside it, a sheet of at most 40% of the height on a phone; Run row hidden once the ruling shows.
- Template rules scoped under `.sm-ui-play` in `styles/ui.css` (list below).
- Ruling: tick or cross on the verdict; "Simplified model" framed, first in the panel.
- Line end: the line view's done marks. Title: larger picture on desktop, "Progress" everywhere.
- How to play: numbered rings joined by a line. Card: the stand-in line picture sits under the points, desktop only.
- A replay that throws is logged and the ruling still comes (`replayEnded`, `tests/a/replay.test.mjs`).
- `data-ga-action`: added to the phone map badges and the two Progress text boxes; the Sources panel's Close is now `close` (it shared `sources` with the button that opens it).

## Checks
- `node --check` on the 10 changed JavaScript files: ok.
- `node --test` on the `tests/a/` files: 61 pass, 0 fail (run before the last two small edits; `replay.test.mjs` rerun after them).
- `tools/build.mjs` ran (content version e20273d3066e817d, sw.js 316 files, version b98936a2ab549529); `game/content` and `game/sw.js` restored.
- No console errors. No page scroll at 390x844 on the screens shot.

## Stills
- Retaken: title, howto, map, line-04, card, rush-card, line-end, progress (16). Not retaken, as the lead asked: play, ruling-wrong, ruling-right, rush-play. `line-04-390.png` came out byte-identical.
- They were checked on contact sheets (reduced size), not opened one by one. Old and new were not put side by side.
- Play and ruling screens and place, connect, trace, dial, sort, order, build (before and after Run) are in the debug folder `scratchpad/codex-debug-screenshots/core2/`.
- After the last CSS rule (hide the order tiles under the phone sheet) and the label move, no new screenshot was taken.
- After-Run views of the templates used the right answer only. Wrong-answer views were seen only for `mark`.
- No `replay` in `src/play/mark/`, so no replay stills.

## For lead B (`src/play/`)
`styles/ui.css` now overrides these from outside; better moved into the template CSS, then dropped there:
- `.sm-play`: one column on desktop, not `1fr 320px`; `overflow: visible`.
- `.sm-play-run`: `align-self: flex-start; width: min(100%, 320px)` at 701 px and up.
- `.sm-mark-root`: no 880 px cap or centring; side column full width.
- `.sm-order .sm-play-side`: Run first (`'run flags undo .'`).
- `.sm-sort-tray`: `repeat(auto-fill, minmax(180px, 1fr))` at 701 px and up.
- `.bul-root`: `padding: 0; overflow: visible`; at 800 px container width Run sits under the board, 320 px.
- `.bul-run`, `.sm-play-run`: hidden after the ruling; `place` and `order` spent tiles hidden under the phone sheet.

## Open
- Small board nodes wrap "Database" mid-word on a phone (`src/board/`).
- No `conductor-wave` or `conductor-point` picture in `art/index.json`, so How to play shows none. The pose choice is in place.
- Phone ruling sheet: long rules need scrolling inside it, with no visible cue.
- Rush card on a phone: some gap remains between More and the picture, partly the picture's own margin.
