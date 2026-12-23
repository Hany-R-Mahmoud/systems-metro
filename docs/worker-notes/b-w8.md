# w8: `connect` template

Done.

## Files
- `systems-metro/game/src/play/connect/index.js`, `connect.css`
- `tests/b/connect.check.mjs` (`SHOTS=<dir>` also writes screenshots)
- `tests/b/views/connect-small.json` + `.js`, `connect-nine.json` + `.js` (test data only)

## Checks
- `node --test tests/b/connect.check.mjs`: 13 passed.
- `node --check` on the touched `.js` and `.mjs` files: passed.
- Screenshots at 390x844 and 1280x800 looked at, then deleted.

## Choices
- A link that repeats a fixed link is refused, like a link drawn twice.
- The line under the tray is a fixed hint; refusals replace it, so a message never moves the nodes.
- Backspace removes the last link. No Undo button: every link has its own Remove.

## For the lead (shared files, not touched)
1. Board: the 44 px Remove button is wider than the 32 px gap between neighbours in a 3-wide phone
   grid, so it covers about 6 px of each node's edge. The check allows up to 8 px for this pair only.
2. Board: two Remove buttons may sit 30 px apart and so overlap each other. Not hit by these views.
3. Board: it always draws an arrowhead on a player link. With `directed: false` the template cuts
   it out of the path after each redraw (MutationObserver). An `arrows: false` option would replace that.
4. Board: no way to drop the Remove buttons on lock. The template takes them out of the DOM.
