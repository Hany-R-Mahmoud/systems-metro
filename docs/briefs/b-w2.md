Read `docs/briefs/b-common.md` first. Your id: w2. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w2`.

Goal: the diagram board, `mountBoard`, used by station cards (static), by six play templates and by the Build Under Load template.
Files you own: `systems-metro/game/src/board/` (`layout.js`, `board.js`, `board.css`, `layout.check.mjs`, `board.check.mjs`).
Contract: plan section 5 (`board/layout.js`, `board/board.js`, the board state table), sections 4 and 6; diagram fields: `docs/template-views.md` section 6 and `data/contract.md` section 3.2.

Build it as absolutely placed HTML nodes over one SVG layer for links, zones, path and token, so labels stay real text at real size. `pieceSvg(name)` comes from `../icons/pieces.js`, which worker w1 writes at the same time in another worktree: import it, and for your own checks serve a scratch stub outside the repo.

Layout:
- Without `at`: columns by longest path from the nodes with no incoming link, ignoring links that close a cycle; order inside a column by the middle of its neighbours so links cross little. With `at`: the grid given.
- Wide space: left to right. Tall space: turned, top to bottom. Same input, same output.
- Links leave and enter at node edges, straight or with 45-degree bends like metro lines, never through another node. Two links between the same nodes run side by side. A label sits on a free part of its link on a tile-coloured ground.
- Node size falls from 96 px to 56 px wide as space shrinks; pressable nodes keep a 44 px target. Nine nodes fit 358×360 with readable labels.
- A `ResizeObserver` lays out again; no loop, no jump of focus.

Board: every state key in the table; keyboard moves between pressable nodes with arrows by position; static boards have `role="img"` and a text description built from nodes and links ("App to Cache, read"). `setState({ diagram })` keeps the elements of nodes that stay.
Checks: `layout.check.mjs` (pure): same input same output; no overlap and nothing outside the box for chains of 3 and 6, a star of 6, a cycle, two rows with `at`, and 9 nodes, each at 358×360 and 640×480. `board.check.mjs` (Playwright): `setState` then `getState` gives the same state for every key; press and keyboard reach `onNode`; `destroy()` leaves `el` empty.
Done when: both checks pass and screenshots of those diagrams, with path, token, marks, badges, load, off and zones on, look clean at both sizes.
