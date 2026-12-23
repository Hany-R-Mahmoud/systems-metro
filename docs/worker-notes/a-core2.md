# a-core2 notes

Status: items 1 to 5 and the picture update done, with the gaps below. Item 6 not done. Stopped at the step cap.
`lead/a-shell` c7441ed merged into `a/core` (fast-forward, no conflicts). My changes are uncommitted.

## Done
- Level: `pickCase(..., first, level)` passes it to `generate`; the store sends 1 only on a reopened, finished station. Tested.
- Replay: `content.js` passes `replay` through; `play-host.js` `playReplay` awaits `handle.replay(family.replay(c, answer))`. No `solve().frames` fallback.
- Card into board: 260 ms transform from the card diagram (or the picture, on a phone build card). `--t-move` is 0 with reduced motion. No move when the address opens play.
- Card diagram fill: `main.js` mounts it with `interactive: []`. Nothing is pressable, as with `false`, but the board takes the panel's height. Amendment 4 says `false`; a lead may want `board.js` to offer this directly.
- Pictures: `line-end` name; build card shows `rush-hour` above the diagram, instead of it on a phone; frame has no grey behind a loaded picture; phone line band shows the whole picture at 128 px (was a cropped 80 px strip).
- Removed the shell's second "Simplified model" label (the build template draws its own).
- Fixed: `__sm.jump` / `finishAll` could be thrown back to the card, or out of the page, by a late `history.go()` (`main.js`: `going`, and a position on every history entry).

## Checked
- `node --check` on the six changed JavaScript files; `node --test` pick, game, station: 10 pass.
- Both sizes, real pictures, sample content: title, map, line view, build card, two-step station, ruling, line complete, Progress, Credits. Menu and build board on phone only.
- Progress: export, paste, import preview. `Add` not pressed. `Copy` not pressed.
- Tab on title, map, line, card: visible outline, no trap.
- `__sm.finish`, `finishAll`: work.
- `game/content/`, `sw.js`, `art/index.json` restored; `git status` shows none of them.

## Remaining
1. Item 6: compare button and label words in `docs/leads/a-shell.md`, Appendix B and `concept.md` with `en.json`.
2. Update bar and offline after one visit (needs `tools/build-sw.mjs`, a page without `?hook=1`, then restore `sw.js`).
3. Not looked at: the phone line view after the band went from 104 to 128 px; the Menu and the build board on desktop; reduced motion in the browser.
4. Replay path not run in a browser (no family or template has it yet).

## For lead B
- Build board at 390x844: focus selects App servers, and its stepper covers the node's name.
- `lru-evict` still shows the stub.
