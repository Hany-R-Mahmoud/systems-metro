# a-markers

State, 2026-12-24: edits written, syntax, JSON and `tests/a` checks pass. The browser look is NOT done.

## Markers

Paths are under `systems-metro/game/src/`.

| Marker | Element | File and line |
|---|---|---|
| `data-ga-copy="title"` | title heading | `main.js:163` |
| `data-ga-copy="subtitle"` | first sentence under the title | `main.js:165` |
| `data-ga-goal` | second sentence under the title | `main.js:166` |
| `data-ga-prompt="open:map"` | title's Start button | `main.js:167` |
| `data-ga-confirmed="open:map"` | How to play heading (what Start shows on a fresh save) | `ui/howto.js:26` |
| `data-ga-prompt="next"` | Got it button | `ui/howto.js:27` |
| `data-ga-world` | map host | `main.js:190` |
| `data-ga-world` | play board (also the ruled board) | `ui/play-host.js:45` |

## Other changes
- `en.json`: `game.title` renamed to `title`; added `subtitle` and `title.goal`.
- `ga.json` `firstlook`: confirmed is now "How to play", next action "Got it". The old lines did not match what Start shows to a new player.
- `design/knowledge.json`: `boundaryNote` on K6 and K8 to K12.
- `docs/verify-limits.md`: written.
- `ga-adapter.js`, `card.js`, `index.html`: not changed.

## Remaining (for a fresh worker)
1. Serve on port 4315 and look at the title, How to play (after Start on a fresh save), map, a card and a board at 390x844 and 1280x800, using `agent-browser` session `a-markers`. Nothing should have moved. The only risk is the line under the title: it is now two inline spans with one space between them.
2. In the same look, check that "Got it" is inside the 1280x800 screen without scrolling. The next-prompt check needs that.

## For other leads
- `src/world/title.js` (not owned here): the markers are set from `main.js`, which replaces the text of `.sm-title-about`. So `title.about` in `en.json` is no longer what is shown; its owner can build the two spans there and drop the key.
- `world` suite (guess, not run): it counts large `svg` and `img` as world, or `data-ga-world-surface`, not `data-ga-world`. The map's drawing counts. The board may score low because its parts are opaque boxes; `src/board/` owner decides after a run.
- Nothing needed in `content/`.

## Process
Step cap was passed (about 50 tool calls): reading used about 41 before any edit.
