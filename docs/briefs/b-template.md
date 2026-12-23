# Brief for every play template worker

Read `docs/briefs/b-common.md` first, then plan sections 4 to 6 and `docs/template-views.md` sections 1 to 4 and 6, plus your template's part of section 5. Your own brief names your template and what is special about it.

Files you own: `systems-metro/game/src/play/<template>/` (`index.js`, `<template>.css`), `tests/b/<template>.check.mjs`, and view files in `tests/b/views/` that you add. Shared modules (`play/*.js`, `play/play.css`, `board/`, `icons/`, other files in `tests/b/`) are read-only for you: if one has a bug or lacks something, work around it in your own folder only if that stays simple, and name it in your report.

Build on what is there: `bindView` for the view, `mountFrame` for the screen, `makeMover` for moves, `mountBoard` for a diagram, `addStrings` for your own text. Don't write a second version of any of them.

The handle is `{ destroy(), getAnswer(), setAnswer(answer), submit(), reveal(expected), lock() }`.
- `getAnswer()` always has the shape of `docs/template-views.md` section 3, with every flag as true or false.
- `reveal(expected)` takes the form `judge` returns, `{ list, orderMatters }` included. It locks the board, puts a tick or a cross on what the player did, and shows what was missed, so a player who was wrong can see why. A right answer never shows a cross.
- Nothing before Run says which move is right.

It is a game, so a move should feel good: a piece lifts under the finger, a target opens to receive it, a dropped piece settles. Keep it to the motion rules of plan section 4.7.

Check file, run with `node --test`, using the helpers in `tests/b/mount.mjs`, at 390×844 and 1280×800:
1. `setAnswer(plain(expected))`, `submit()`: `onSubmit` receives the same answer, once, and `judge` says it is correct.
2. A right answer played with the pointer only, and another with the keyboard only.
3. No page scroll; every interactive element at least 44×44 px; nothing overlaps; `destroy()` leaves the element empty.
4. `reveal` after a wrong answer marks the wrong and the missed parts.

Screenshots to look at: at the start, half played, and after `reveal` of a wrong answer, at both sizes, for the smallest and the largest case you have.
Done when the check passes and those screenshots look clean.

Also read `docs/worker-notes/b-w2.md` (board) and `docs/worker-notes/b-w3.md` (frame, mover, test page) before you start; `tests/b/dummy/index.js` is a small full example. The screen must look right inside `tests/b/page.html` at both sizes. Real gold families are in `content/families/` (read-only).
