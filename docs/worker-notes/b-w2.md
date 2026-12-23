# w2: diagram board

## Done
- `systems-metro/game/src/board/layout.js`, `board.js`, `board.css`, including the six contract changes sent mid-task.
- `tests/b/layout.check.mjs` (pure), `tests/b/board.check.mjs` (Playwright; `SHOTS=<dir>` also writes screenshots).
- `systems-metro/game/src/icons/pieces.js` is an identical copy of the lead worktree's file, left in place.

## Things template workers should know
- A board mounted with `interactive: false` sizes its own height from its width. This is fixed at mount, so
  mount with an array or `true` (even if you lock it later) when the template gives the board its box.
- `layout()` takes one extra option, `extra: [[from, to]]`: links that are routed but never move nodes.
  It also returns `nodeHeight`.
- A node is 56 to 96 px wide and at least 56 px high. Count shows as `×3`, or `2/3` when `lost` is set.
- An off zone also draws its nodes as off.
- Player link buttons exist whenever `onLink` is given, and are part of the board's arrow-key group.

## Open
- The board's own words ("Remove link A to B", "Parts:", "Links:", "off", "selected", "copies", "down",
  "request is here") are written in `board.js`, not taken from `play/strings.js`.
- The first screenshot run logged `<rect> attribute width: A negative value is not valid ("-1")` twice (zone frames).
  Later runs did not show it and the cause was not found.
- A diagram with `at` and zones keeps the author's grid, so a frame can take in a node that is not its own.
- With many links in a small box, lines can cross node corners' badges, and a walk pill can sit a little off its link.
- Checked at 358×360 and 640×480 board boxes only; not at full 390×844 or 1280×800 screens (no template yet).
- `tokens.css` is not in this worktree, so the check used the contract's hex values and a test `--line`.
