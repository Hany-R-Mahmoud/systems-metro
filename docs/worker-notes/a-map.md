# a-map notes

## Done
- Metro map (`world/routes.js`, `geometry.js`, `map.js`), line view (`world/line.js`), `styles/world.css`, `world/_dev.html`.
- Test: `tests/a/geometry.test.mjs` (moved to the worktree root per contract amendment 2), 12 of 12 pass.

## Wiring for a-shell
- `mountMap(el, { curriculum, states, suggested, onLine, t })`; `mountLine(el, { line, states, onStation, frame, t })`.
  Both return `{ update(states), destroy() }` and fill the height of `el`, so `el` needs a bounded height.
  Link `styles/tokens.css` and `styles/world.css`.
- `states` is `{ "L04-S05": "new" | "seen" | "done" }`; a missing id means new. `suggested` is a line id.
- `t(key, fallback)` must return text with `{…}` placeholders intact. Keys: `map.label`, `map.lineLabel`
  (`{n} {name} {done} {total}`), `map.suggested`, `line.stationLabel` (`{n} {title} {play} {state}`),
  `play.journey`, `play.workshop`, `play.rush-hour`, `state.new`, `state.seen`, `state.done`.
  They are not in `i18n/en.json` yet (not an owned file). `map.hint` is left to the shell.
- Line names, station titles and ids come from the curriculum.
- Map layout is picked from the size of `el`: tall (badges on the drawing, names in a three-column list below)
  under 720 px wide or when portrait, otherwise wide (names at line ends).
  In tall layout the list buttons hold focus and `data-ga-action`; the drawing is pointer-only.
- Line view switches to the stepped desktop layout at 720 px.

## Design
- Line 13 is the ring. Lines 1 to 12 start on it and run outward, clockwise from the top left; none cross each other.
- The first station of each line sits a short way out from the ring.

## Checked
- Screenshots at 1280×800 and 390×844: map and Cache Line view.
- Script check on desktop: lines 1 to 13 take focus in order, Enter opens, arrows move between stations,
  nine stations fit without scrolling.

## Not checked or open
- With the shell's top bar the drawing gets less height; on a phone the name list takes 252 px (five rows),
  so look again once the shell is in. Very short screens shrink the drawing and its text.
- Keyboard on the phone list and touch on a real device were not tried.
- On a phone, stations on lines 2 and 8 sit close (about 17 px between centres) but do not touch.
- The `focus-visible` outline offsets were not screenshotted again after the last change.
