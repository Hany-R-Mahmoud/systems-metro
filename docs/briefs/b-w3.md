Read `docs/briefs/b-common.md` first. Your id: w3. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w3`.

Goal: the core every play template stands on.
Files you own: `systems-metro/game/src/play/bind.js`, `answer.js`, `drag.js`, `frame.js`, `play.css`, `strings.js`, `_checks/`, `_dev/`.
Contract: all of `docs/template-views.md`; plan sections 4, 5 and 6.

1. `bind.js` and `answer.js`, pure, no DOM. `$round` works on decimal text, half up, never through a float. Numbers compare exactly as integers, decimals with a tolerance of 1e-9.
2. `_dev/views/`: the four gold views copied from `docs/template-views.md` (`cache-aside`, `lru-evict`, `ttl-fresh`, `availability`), each `{ "family", "template", "view" }`.
3. `_checks/answer.check.mjs` (`node --test`): each binding form, its errors, and all 41 cases in `data/cases/` of those families judged with the matching answer in `data/expected/` as `solved`: the plain expected answer is correct, and at least three changed answers per family are wrong (order swapped, one item missing, a flag turned, the last digit moved).
4. `_checks/check-view.mjs <family folder>` as in `docs/template-views.md` section 7. It also takes a folder that holds `family.json`, `cases.json` and `expected.json`.
5. `drag.js` (`makeMover`) and `frame.js` (`mountFrame`). Drag, tap-then-tap and keyboard all end in the same `onDrop`.
6. `_checks/server.mjs` (static server for the worktree root on 127.0.0.1, port 0, no directory listing, no path outside the root) and `_checks/mount.mjs`, helpers the template workers use for the mount check in plan section 8: open the dev page, set and submit an answer, measure targets, page scroll and leftovers.
7. `_dev/index.html` with `?t=<template>&f=<family>&c=<case id>`, which defines the colour tokens of `data/contract.md` section 8, links the CSS files that exist, mounts the template in a 390×844 or 1280×800 page with a 56 px header, and prints the answer and verdict under a `data-test` attribute. `_dev/shot.mjs` takes the two screenshots into the folder given.

`board/`, `icons/` and the templates are written by others at the same time: import nothing from them except in `_dev`. Prove the frame and the mover with a small dummy template in `_dev/`.
Done when: `node --test` on your check files passes, the dummy template works by drag, tap and keyboard at both sizes, and the screenshots look clean.
