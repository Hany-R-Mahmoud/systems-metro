# a-clean notes

Status: not done. Items 1 to 3 and addition 1 are in. The line 4 play-through stopped after stations 1 and 2 (step cap; about 80 tool calls). Uncommitted on `a/core`.

## Done
- Stub removed: `ui/stub-play.js`, `.sm-ui-stub*`, the `stub.*` strings, its test. A template that fails to load now throws into the "This board couldn't be opened." notice (not tried in a browser).
- "Not judged yet" removed (only the stub reached it): `ruling.unjudged`, the notice fallback for a missing ruling card (now a static import), the `null` case in `game.js`.
- Dev pages removed: `card/_dev.html`, `card/_dev-data.js`, `world/_dev.html`, `ui/_dev-screens.html`. Strings `play.step`, `play.skip` removed.
- Ruling: a cut line and shade at the bottom of the text while there is more; gone at the end; the button stays below. Seen on L04-S01 and S02 at 390x844.
- `lead/a-shell` b52042f merged (fast-forward, no conflicts).
- Build ruling: `rulingLines` gives the notes; a failed build lists only the failed checks' rules; notes stand above the rules. Seen on L04-S09 with the untouched (failing) build at both sizes, reached with `?hook=1`. A passing build was not looked at.

## Checks
- `node --check`: `ui/play-host.js` (after the last edit), `game.js`, `card/ruling.js` (before the notes move; that move was seen working in the browser).
- `node --test tests/a/*.test.mjs`: 60 pass, 0 fail.
- `game/content/`, `game/sw.js`, `game/art/index.json`: not touched.

## Line 4 findings
| Station | What happened | Whose |
| --- | --- | --- |
| 1 | Wrong run, Retry, right run: works | none |
| 1 | Phone, after a wrong run: the right-answer chips overlap the App and Database nodes; "Database" wraps mid-word | B (`place`), C (board) |
| 2 | Solved by keyboard alone: works | none |
| 2 | After three steps, Tab reaches Run; Enter on it with part 2 empty moves to part 2 and says "Add at least one step to every part." Easy to leave part 1 one step short without seeing it | B (`order`) |
| 9 | "Simplified model" shows twice, on the board and in the ruling | A or B, lead to choose |
| 9 | Uptime reads 0.9899999 | C (format) |

## Remaining, for a fresh worker
1. Stations 3 to 9 from the title at 390x844 without `?hook=1`; wrong answer first on at least one more (1 done, three needed); then line-complete card, map, reload, one finished station again (level 1); then stations 1, 5, 9 at 1280x800.
2. L04-S05: Run, replay with Step and with Skip, ruling only after it ends, Next into step two, wrong and right answer there, Back during a replay (no ruling, no error). No replay console warnings expected.
3. The console was not read at any point.

## How to replay the run
- Open `?seed=1`: cases repeat. Scratch script `solve.mjs <station> <attempt> [level]` printed each case and answer by importing `seq/pick.js`, `play/answer.js` and the family's `solve.js` with `hashSeed(1, 'L04-S0n', 0, attempt)`.
- Map line buttons have no `data-ga-action`; click them by snapshot ref.
- `game/sw.js` is older than this tree (still lists `ui/stub-play.js`): run `tools/build.mjs` before any test of the built game.
