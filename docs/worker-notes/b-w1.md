# w1: piece icons

Done. `systems-metro/game/src/icons/pieces.js` exports `PIECES` and `pieceSvg(name)`; `pieces.check.mjs` passes 3 of 3.

## For callers
1. The SVG has no width or height: size it with CSS.
2. Stroke and fills are inline styles. Change the accent with `--piece-accent`; the page must define `--ink`, `--tile` and `--concrete`.
3. Stroke is 2.5 units on the 48 grid, so it scales with the icon (about 1.5 px at 28 px).

## Outlines
client: phone. dns: signpost. cdn: hub with four points. balancer: one line into three arrows. gateway: arch with an arrow through. service: hexagon with a play mark. cache: bolt on a shelf. database: drum. replica: two drums. queue: three boxes between rails. worker: gear. store: crate of files. search: lens over lines. lock: padlock. clock: clock face. monitor: screen with a pulse. zone: dashed square.

## Seen
Sheet of all 17 at 28, 48 and 96 px, at 1280x800 and 390x844 (Playwright Chromium, 1x). Not checked in Safari or Firefox. Recognition was judged by the worker only, not tried on a new person.

## Open
`node --test` warns `MODULE_TYPELESS_PACKAGE_JSON`: no `package.json` with `"type": "module"` covers `game/src`. The check still passes. Not my file.
