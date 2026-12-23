done

# w9 notes: `sort`

## Files
- `systems-metro/game/src/play/sort/index.js`, `sort.css`
- `tests/b/sort.check.mjs`
- `tests/b/views/sort-two.json` + `.solve.js`, `sort-five.json` + `.solve.js` (test data)

## Checks
- `node --test --test-concurrency=1 tests/b/sort.check.mjs`: passed (18 tests).
- `node --check` on the module, the check and both solve files: passed.
- Screenshots at both sizes and at 390x704: looked at, then deleted.
- `mount` has no entry animation and measures nothing. Not checked under the shell's scale transform.

## Behaviour
- No Undo button. Backspace takes back the last item put away; touch uses "Back to tray" or a drag to the tray.
- Tapping another item in the held item's own bin picks that one. Tapping an item in another bin drops into that bin.
- After reveal: the first part with a mistake opens; a bin with over 4 items widens (phone: sign moves on top).
- On a 620 px tall phone area with 5 bins and 8 items the tray scrolls. Items don't pan it (`touch-action: none`), only the gaps do; placing items brings the rest into view.

## Shared modules, not changed
- The handle has no `replay(frames)` (docs/template-views.md section 8). The example shell code there calls it, so the shell or this template needs it before that lands.
- `check-view` does not read `tests/b/views/`; the two views are covered by the mount check only.
