answer ready

# w3 notes

bind.js and answer.js are unchanged since the lead's commit 5a78fc2.

## Checks
- `node --test tests/b/answer.check.mjs tests/b/check-view.check.mjs tests/b/mount.check.mjs`: 14 passed (before the last drag.js put-back edit); `mount.check.mjs` rerun after that edit: 4 passed.
- `node --check` on every module and check file: passed before that last edit.
- Screenshots of the dummy at 390x844 and 1280x800, mid-move and after reveal: clean; folder deleted.

## For template workers
- `makeMover`: a drop outside any target calls `onDrop(id, null)` (do nothing but redraw). Removal is a drop on a `tray` or `tray:x` target. Escape cancels without calling `onDrop`.
- `external: true` elements get drag only; call `press(id)` from the board's `onNode`. A button standing inside an external element stays the mover's.
- `onBack` (extra option) answers Backspace. Arrows move inside the nearest `[data-group]`.
- `mountFrame` also exports `markIcon(right)`. Templates register text with `addStrings`.
- Desktop full width for `order` and `mark`: override `.sm-play` grid columns in the template CSS.
- `tests/b/dummy/index.js` is a full example. `tests/b/mount.mjs` header shows the mount check.

## Open
- Flags draw no piece icon (icons/ did not exist here). In frame.js, add `pieceSvg(flag.piece)` once merged; `data-piece` is already set.
- `systems-metro/game/styles/tokens.css` is a byte copy of the lead's file, left in place as asked.
- package.json has no `"type": "module"`; node runs the `.js` modules but warns. Dispatcher's file.
- `board/board.css` and `<template>.css` may be missing; `mount.mjs` ignores console errors from `.css` URLs.
- `judge` returns a module's own `judge` result as it is; `expected` keeps `{ list, orderMatters }` wrappers.
