# w5: `mark` template

Done, including the one-tray `lru-evict` (lead's mid-task change). Replay, `opens` and strip `entry` are not built.

## Files
- `systems-metro/game/src/play/mark/index.js`, `mark.css`
- `tests/b/mark.check.mjs` (12 tests; `SHOTS=<dir>` writes screenshots)
- `tests/b/views/lru-evict.json` (now one tray), `lru-two-trays.json` (old view, 3 cases), `mark-room.json`, `mark-big.json` (12 cards, 6 trays, one switch)

## Checks
- `node --test tests/b/mark.check.mjs`: 12 passed, both sizes; all 24 gold cases (with the new `lru-evict` test view).
- `node --check` on `index.js` and the check file: passed.

## Choices to know
- Tiles face passes no `parts` to the frame: each tray header carries its number ring and chooses the active tray. The diagram face keeps the frame's stops.
- A card tap sends at once; the mover is used for drag and arrows only. Reorder: drag, or Shift+arrow. No tap-then-tap reorder, because a tap takes the card out.
- After `reveal` the source cards are hidden and the trays show the right sequence (ordered) or what was missed.
- With no `parts`, one tray named "Your picks".
- Six trays with long content scroll inside the work area on a phone; the check allows that for `mark-big` after reveal only.

## Open
- `content/families/lru-evict/family.json` still has the two-tray view (read-only for me): needs the section 5 example.
- `mover.drop` (`play/drag.js`) tries to focus the drop target; a tray is not focusable, so focus can fall to the page after a pointer drag from a tray card. Keyboard moves are not affected.
