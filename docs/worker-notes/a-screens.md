# Worker notes: a-screens

Status: done.

## For a-core (wiring)
- `mountProgress(el, { t, store, curriculum, transfer, onMerged })` in `game/src/ui/progress.js`. `transfer` is the module `seq/transfer.js`. Returns `{ update, destroy }`; `onMerged(save)` runs after Add.
- Pass a curriculum whose stations carry `steps` (from the station content). A station without `steps` counts as done when step `#0` is done.
- `mountCredits(el, { t, sources, licences })` in `game/src/ui/credits.js`. `sources` is a promise of source records (`publisher`, `url`, `summary`). `licences` is optional (`[{ name, text }]`); the three from the brief are built in. Retry reloads the page, since a failed promise can't be run again.
- Link `styles/screens.css` in `index.html`. Each panel is `100dvh - 56px` high and scrolls itself.
- The line band uses `--line`. Focus the heading (`h1`, `tabindex="-1"`) on screen change.
- `data-ga-action`: `export`, `copy`, `import`, `add`, `cancel`, plus `source` (links) and `retry` on Credits. The two text areas carry none.
- `h()` is exported by `progress.js`; move it to the shared DOM helper if wanted.

## Keys for `en.json` (fallbacks are in the code)
- `progress.`: title, stations, lines (both use `{done}` and `{total}`), exportTitle, yourCode, copied, copyByHand, importTitle, paste, add, cancel, holds, holdsStations, holdsSteps, holdsBest, added, addedUnsaved, newStations, newSteps, newBest, nothingNew, unsaved, noImport, future, corrupt, blocked
- `credits.`: licences, loading, failed, none, font.name, font.text, engine.name, engine.text, tool.name, tool.text
- Locked keys used: progress.export, import, copy, bad, confirm; credits.title, original; card.sources; play.retry

## Checked
- `node --check` on the three JavaScript files; 3 unit tests pass.
- Screens at 390x844 and 1280x800: empty, middling and full save, storage off, bad code, preview, added, 200 sources, failed sources. Not every state at both sizes.
- Keyboard: Tab and Enter reach Import and Add; focus lands on Add after Tab from the preview. A bad code left the save empty on screen.
- Dev page: serve the worktree root on 4313, open `systems-metro/game/src/ui/_dev-screens.html?screen=progress&save=mid`.

## Open
- Not exercised in the browser: clipboard refusal, Cancel, a save from a newer version, a corrupt save.
- The MIT notices show the licence name only. The licence text with its copyright line should ship with the game files.
