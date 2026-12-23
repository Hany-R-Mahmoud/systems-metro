# c-screen notes

## Done
- `hideLimit` and `needs` on checks; `play/build/ruling.js` (`rulingLines`).
- `format.js`: an actual and limit both under 1 keep 7 places unless that would hide a miss.
- `rush-limiter`: servers, batch, counter are linked in a row. `rush-zones`: dashed "holds" links.
- Test files are in `tests/c/` (`build-page.html`, `format-check.mjs`); `sim/_dev/` is deleted.

## Control covering a node name
- Cause: the shell scales the play area while the template places the control. `placeStepper` mixed
  scaled `getBoundingClientRect` values with unscaled `offsetWidth` and `style.left`.
- Fix: rects are divided by the current scale. No free place still means the info line, always the same spot.
- Seen in the real game with the old code by holding the shell's animation half-way (Zones, Cache,
  Edge sites names and counts). Unforced headless runs did not show it.
- `build-template.check.mjs` checks the control against every name, count and badge, and has one
  scaling-mount case (`rush-pool`, failed on the old code).

## Checks
- Sizes: 358x620, 390x844, 390x788 (the joined game's template area under its 56 px header), 1280x800.
- A fourth argument limits the run to one family.

## Open
- `systems-metro/game/content/` is generated: run `tools/build.mjs` so the game gets the two diagrams.
- `rush-chat` `family.json` has no `view.checks.ordered`, so its meter and ruling line read "ordered".
