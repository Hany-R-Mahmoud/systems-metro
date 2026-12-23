# w4 notes: `order`

## Done
- `systems-metro/game/src/play/order/index.js`, `order.css`.
- `tests/b/order.check.mjs`, `tests/b/views/order-seed.json` (seed 7 of `cache-aside`, 5 parts).

## Checks
- `node --test tests/b/order.check.mjs`: passed (all 8 gold cases at both sizes; pointer only; keyboard only; write-through in both orders; layout also at the 358x620 and 1000x600 boxes; reveal; destroy).
- `node --check` on `index.js` and the check file: passed.
- Screenshots at 390x844 and 1280x800 (start, half, full, wrong reveal): looked at, then deleted.

## Choices
- A tap on a tray tile adds it at the end. While a placed tile is held, its empty spot in the tray reads "Take out".
- Used tiles leave a dashed spot, so the tray does not move under the finger.
- After a wrong part, the tray shows the right order (dashed: a step the player did not have) and the first wrong part opens.
- With `repeat`, a sequence ends at 12 stops. No family uses `repeat` yet, and it is not covered by a check.

## For the lead (shared files, not changed)
- The frame has no call to mark a part stop right or wrong. `order` appends `markIcon` to `.sm-play-stop` itself; the stop's accessible name still says "filled in" or only the part name. A `frame.markParts([bool])` would fix both.
- Playwright treats the `aria-disabled` Run as disabled: checks need `click({ force: true })` to press it.
