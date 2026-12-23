Read `docs/briefs/b-common.md` first. Your id: w1. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w1`.

Goal: draw the 17 pieces as original SVG icons in code.
Files you own: `systems-metro/game/src/icons/pieces.js`, `systems-metro/game/src/icons/pieces.check.mjs`.
Contract: plan section 5, `icons/pieces.js`; look: section 4.3.

Each piece must be told apart by its outline alone at 28 px, in one colour, by someone who has never seen it: client (a person's device), dns (a name turned into an address), cdn (edge points around a centre), balancer (one line splitting into several), gateway (a gate that requests pass), service (a running program), cache (a small fast shelf), database (a drum), replica (a second drum behind the first), queue (items waiting in line), worker (a gear or hand at work), store (a crate or bucket of files), search (a lens over lines), lock, clock, monitor (a gauge or pulse on a screen), zone (a dashed area). Avoid text inside icons. 2.5 px strokes on the 48 px grid, straight and 45-degree lines first, round joins, 3 px of free margin, at most one accent area per icon.

Build the SVG with `createElementNS` from data in the file, so nothing uses `innerHTML`.
Check: `pieces.check.mjs` (`node --test`, with a tiny fake `document` in the check) proves 17 names in contract order, viewBox, `aria-hidden`, and that an unknown name throws.
Look at all 17 in one sheet at 28, 48 and 96 px through a scratch HTML page and Playwright (installed in `node_modules`), scratch files outside the repo.
Done when: the check passes and you would recognise every icon at 28 px without its name.
