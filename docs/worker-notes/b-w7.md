# w7: `place` template

## Done
- `systems-metro/game/src/play/place/index.js`, `place.css`.
- `tests/b/place.check.mjs` (`SHOTS=<dir>` also writes screenshots).
- `tests/b/views/place-edge.json`, `place-wide.json`, each with a tiny `.solve.mjs` used by the check.
  `page.html` builds its own module from the view file's `expected`.

## Checks
- `node --test tests/b/place.check.mjs`: 6 passed.
- `node --check` on `index.js` and the check file: passed.
- Screenshots at 390x844 and 1280x800 (start, half, mid-drag, reveal): looked at a sample, clean; folder deleted.

## Behaviour
- A platform without a label shows "Platform n".
- With flags the answer is `{ parts: [map], flags }`. `parts` in a `place` view is not read.
- Backspace takes off the last piece put down. No Undo button (plan rule 13 asks for it only on `trace` and ordered lists).
- At reveal the right piece sits in a small chip beside a wrong or empty platform, on the first side clear of
  nodes and links. In a very tight diagram it falls back to below the platform and may cover a line.

## Shared modules: worked around here, could be fixed there
- `drag.js` `paint()` leaves `sm-play-source` and `sm-play-target` on an element that drops out of
  `sources()` or `targets()`; this template removes them itself.
- `board.js` rewrites node `aria-label` on each redraw and has no option for a slot's accessible name;
  this template sets the name again after every redraw and resize.

## Not checked
- Real touch device, screen reader, a view with `flags`, running animation (the check page reduces motion).
