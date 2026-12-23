# Plan, lead B (Board)

Paths are under `systems-metro/game/src/` unless they start with `/` or `docs/`. `docs/template-views.md` is part of this plan: the view language, answer shapes and limits are there and are not repeated here.

## 1. Stack
Plain ES modules, no bundler, no framework, no dependency. Browser APIs of current Chrome, Safari and Firefox. No `typescript` or `jsdom` is installed, so the typecheck is `node --check <file>` on every file touched. JSDoc types on exported functions. Unit checks: `node --test`; mount checks use the installed Playwright Chromium.

## 2. Local setup
Worker worktrees `/.worktrees/b-board-<id>` on `b/<id>`, with the four links of amendment 1. Servers listen on 127.0.0.1 with port 0. Screenshots go to `/private/tmp/claude-502/s/666250323310/scratchpad/codex-debug-screenshots/<id>/`, never in the repo.

## 3. Files and owners

| Path | What | Worker |
|---|---|---|
| `icons/pieces.js` | the 17 pieces | w1 |
| `board/layout.js` | pure layout: diagram + size in, positions and link routes out | w2 |
| `board/board.js`, `board/board.css` | `mountBoard` | w2 |
| `play/bind.js`, `play/answer.js` | binding language, `expectedFor`, `sameAnswer`, `judge`; pure | w3 |
| `play/drag.js` | one drag, tap and keyboard mover for all templates | w3 |
| `play/frame.js`, `play/play.css`, `play/strings.js` | the screen around every template | w3 |
| `/tests/b/` | `server.mjs`, `check-view.mjs`, `mount.mjs`, `page.html` (test page), `shot.mjs`, `views/<gold family>.json`, one check file per module. Never shipped, so it stays | w3, then each template worker adds `<template>.check.mjs` and its own view files |
| `play/order/`, `play/mark/`, … | `index.js`, `<template>.css` | one worker each |

## 4. Conventions

1. **Tokens.** CSS uses `var(--ink)` and the other names of contract section 8 with no fallback hex. Accent is `var(--line)`, set by the shell on the station root. Line 13 is white and line 4 yellow, so an accent shape always has an ink outline. Text never uses the accent colour. The token file is `systems-metro/game/styles/tokens.css`; the check page links it.
2. **CSS.** Every class starts with `sm-board-`, `sm-play-` or `sm-<template>-`. No inline event handlers, no `<style>` injection. The page links the CSS files: `board/board.css`, `play/play.css` and each `<template>.css`.
3. **Look.** Flat metro signage: tile-white ground, 2 to 3 px ink outlines, straight and 45-degree lines, rounded line joins, station rings. No gradients, no shadows deeper than 2 px, no emoji, no pictures.
4. **Text.** At least 13 px on phone. Labels wrap to two lines at most, then shrink the node, never the text below 12 px. Shared player text comes from `play/strings.js` (`addStrings(map)`, `setStrings(map)`, `text(key)`); a template registers its own strings from its own folder. "Run" is the locked string `play.run`.
5. **Input.** Every move works three ways: drag; tap to pick up then tap the target; keyboard. Keyboard: Tab reaches each group, arrows move inside it (roving tabindex), Enter or Space picks up and drops, Escape puts back, Backspace removes the last item. Interactive elements are real `<button>`s with an accessible name; state changes go to one polite live region. Focus is always visible and never lost after a move.
6. **Touch.** Targets at least 44×44 px, `touch-action: none` only on draggable things. Pointer capture; a drag cancelled by the system puts the piece back.
7. **Motion.** 120 to 220 ms, transform and opacity only, none under `prefers-reduced-motion: reduce`.
8. **Colour is never the only signal.** Right and wrong in `reveal` use a tick or a cross as well.
9. **Case text is data.** Always `textContent`, never `innerHTML`.
    `mount` draws its first frame at once at the final size, with no entry animation, and measures with `clientWidth` and `offsetWidth`, because the shell scales the area on Start.
10. **Destroy** removes every listener, observer, timer and node the module added.
11. **Errors.** A bad view throws an `Error` naming the family, the case id and the path. Never a blank board.
12. **Answers.** `onSubmit` runs once per attempt: Run locks until the shell mounts again. Nothing on screen says which move is right before Run; an incomplete answer is not a hint either.

13. **Taking back.** Everything the player adds can be taken back by touch: tap a placed tile to pick it up, drop it on the tray to remove it, and a 44 px Undo in the frame for `trace` and ordered lists.
14. **Shared files.** `play/*.js`, `play/play.css`, `board/` and `icons/` change only between waves, through the lead. A template worker that needs a change there writes it in its report.

## 5. Contracts between modules

```js
// icons/pieces.js
export const PIECES;                       // the 17 names, contract order
export function pieceSvg(name);            // SVGElement, viewBox 0 0 48 48, aria-hidden, sized by CSS
// Outline var(--ink), body var(--tile), accent var(--piece-accent, var(--concrete)). Unknown name throws.

// board/layout.js  (pure, no DOM)
export function layout(diagram, { width, height });
// → { orientation: 'row'|'column', nodeSize, nodes: { id: { x, y } },         centre points in px
//     links: [{ from, to, points: [[x, y]…], label: { x, y } | null }], zones: [{ id, x, y, width, height }] }
export function normalise(diagram);        // fills defaults, applies chain, checks ids; throws on a bad diagram

// board/board.js
export function mountBoard(el, { diagram, slots, interactive, onNode, onLink, label });
// slots: { slotId: tile | null } initial content, tile = { id, piece, label }
// interactive: false (cards) | true (all nodes are buttons) | [node ids]. Also a state key, so it can change after mount.
// label: accessible name of the whole board. A static board sets its own height from its layout.
// The board alone handles press, Enter, Space and arrows on its nodes, and reports each press once through onNode.
// onNode(id, event), onLink([from, to], event): player pressed a node or a player-made link
// → { getState(), setState(partial), nodeEl(id), pointToNode(x, y), destroy() }
```

Board state, all serialisable; `setState` merges the keys given and redraws; `getState` returns a copy:

| Key | Shape | Meaning |
|---|---|---|
| `diagram` | diagram | replace the diagram (lead C adds and removes parts this way); nodes that stay keep focus |
| `slots` | `{ id: tile \| null }` | what stands in each slot |
| `links` | `[[from, to]]` | links the player drew, in the accent colour with ink edges. When `onLink` is given, each has a 44 px button at its midpoint, named "Remove link A to B" |
| `selected` | `[ids]` | ringed nodes |
| `token` | id or null | where the request stands |
| `path` | `[ids]` | the walk so far, drawn along links with small step numbers |
| `marks` | `{ id: 'right' \| 'wrong' \| 'missed' }` | tick, cross, or dashed ring |
| `badges` | `{ id: text }` | short live value on a node |
| `load` | `{ id: 0…n }` | fill bar on a node; above 1 shows overload with a `!`, not only colour |
| `off` | `[ids]` | failed or disabled nodes or zones, crossed and grey |
| `lost` | `{ id: n }` | how many of a node's copies are down |
| `interactive` | as in the options | which nodes can be pressed |
| `counts` | `{ id: n }` | copies, overrides `count` |

```js
// play/bind.js      bind(value, { case, solved }) → plain JSON.  Pure.
// play/answer.js
export function bindView(family, c);                     // everything except expect, defaults applied
export function expectedFor(family, c, solved);          // bound expect; { list, orderMatters } kept
export function sameAnswer(family, c, answer, expected); // → { correct, parts: [bool], flags: { id: bool } }
export function judge({ family, module, case, answer }); // docs/template-views.md section 1
export function plain(expected);                         // { list } wrappers removed: the player's answer shape

// play/drag.js
export function makeMover({ root, sources, targets, onDrop, onPick, announce });
// sources, targets: () => [{ id, el, external }], read again at each move. Ids are per element, not per tile:
// 'tray:cdn', 'slot:s1', 'seq:2'. onDrop(sourceId, targetId): targetId null means put back; removal is a drop on 'tray'.
// → { refresh(), press(id), picked(), cancel(), destroy() }.  Drag, tap-then-tap and keyboard as section 4.5.
// external: true marks a board node. The mover then only listens for a drag on it; its taps and keys belong to the
// board, and the template passes them on with press(id) from onNode. One press never fires twice.

// play/frame.js
export function mountFrame(el, { bound, onRun, onPart });
// onRun fires only when ready; otherwise the frame goes to `part` and shows and announces `message`.
// Flags sit just above Run on phone. Draws ask, facts, strips, part stops, flags, Run and the live region; gives the template its work area.
// → { work, trayEl, setPart(i), setPartDone(i, bool), setReady({ ready, part, message }), setUndo(fn | null), getFlags(), setFlags(f), announce(text), lock(), markFlags(f), destroy() }
```

Every template's `index.js`: `export function mount(el, { family, view, case, onSubmit })` returning the handle in `docs/template-views.md` section 1. `setAnswer(x)` then `getAnswer()` returns `x` unchanged, for lists of unordered marks too.

## 6. Screen shape
- **Phone (up to 700 px wide):** ask, facts and strips on top; work area takes the rest; the tray of tiles at the bottom above a full-width Run. No scroll in `el`.
- **Desktop:** ask on top; work area left, tray, flags and Run in a right column 320 px wide. `order` and `mark` may use the full width.
- Two or more `parts`: a row of ring stops joined by a line, numbered, the current one filled, finished ones ticked as filled in (not as right).
- Run is `aria-disabled` until every part of `order`, `trace`, `place` and `sort` has what it needs (order and trace: at least one move; place: every slot; sort: every item). Pressing it then moves to the first unfinished part and says what is missing. `mark`, `connect` and `dial` can always run.

## 7. Readings of unclear rules
1. Contract section 4 gives bare answer shapes, while the gold keys are objects with several facts (`evicted` and what stays; steps and `cachedAtEnd`; `availability` and `meetsTarget`). Built to the key: `view.expect` maps `solve` output to the template's answer, and `parts` and `flags` let one screen ask for all of it.
2. `availability` keys have up to 18 decimals. The player sets 4 places; the key is rounded half up for the comparison.
3. `lru-evict` asks which keys remain, not their order, so the second tray compares as a set. `hits` and `misses` are not asked, so they are not judged.
4. "No worded choice buttons": nodes, tiles and switches are board objects. No template shows a list of worded answers to pick one from; `mark` with `items` is for keys, requests or values.

5. Red-team, 25 findings in `docs/red-team-b.md`: 1 to 25 applied, with these choices. 5 and 6 are met by `accepts(c)` of contract amendment 2, not by a new `anyOf`. 9 is met by amendment 2. 21 is met by a limit of 12 characters on diagrams with more than 6 nodes. 22 raises `sort` to 5 bins and `dial` to 6 dials. 23 adds `parts` to `sort`; no ring layout.

## 8. Order of work

| Wave | Workers | Check |
|---|---|---|
| 1 | w1 pieces; w2 board; w3 play core; red-team of this plan | layout and bind unit checks; the 41 gold cases of the four families judge right with the expected answer and wrong with a changed one |
| 2 | w4 `order`; w5 `mark` | mount checks, screenshots. MERGE READY |
| 3 | w6 `trace`; w7 `place`; w8 `connect`; w9 `sort`; w10 `dial` | the same. MERGE READY |
| 4 | w11 keyboard and phone pass over all seven, one fix round | last MERGE READY |

Mount check, per template: at 390×844 and 1280×800, mount with a gold case (or a made case in `/tests/b/views/` for a template with none), `setAnswer(expected)`, `submit()`, and `onSubmit` receives it unchanged exactly once; play one answer with the keyboard only and one with the pointer only; no page scroll; every interactive element at least 44 px; `destroy()` leaves `el` empty.
