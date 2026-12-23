# a-line4 notes

Status: not done (step cap). Item 1 is done, item 2 is done up to station 6, item 3 is not started. Uncommitted on `a/core`.

## Faults
| Station | What happened | Whose | State |
| --- | --- | --- | --- |
| 5 step 2, 390x844, ruled | The spent card tray (`mark`, cause step: no right answer to show) stayed, and the Right/Wrong strip was cut off under the board | A (`styles/ui.css`) | fixed, seen with "Wrong" |

No other fault seen.

## Seen to work (390x844, `?seed=1`, no hook)
- Station 5 step 1: wrong run, replay by itself, with Step, with Skip; ruling only after it ends; Retry; right answer; Next into step 2.
- Station 5 step 2: wrong and right answer; Back in the middle of a replay gives the card, no ruling, no console message, and the station starts cleanly.
- Station 5, reduced motion: still table and Next, then the ruling.
- Station 5, 1280x800: replay (level 1 case). Stills: `s5-mid-m.png`, `s5-mid-d.png`, `s5-still-m.png` in the scratchpad `codex-debug-screenshots/a-line4/`.
- Stations 1, 2, 4, 6 right answers; 3 and 4 also a wrong answer first and Retry (on 4 the right answer after Retry led to Next).
- Console and page errors: empty at each read (after station 5 parts, and at the end after station 6).

## Remaining
1. Station 7: card opened and started, not answered. Then 8 (dial) and 9 (passing build: `appServers` 4, `dbNodes` 2, `cache` true).
2. Line-complete card (once only), map with line 4 done, reload keeps it, station 1 again deals a level 1 case.
3. Stations 1 and 9 at 1280x800, right answers.

## How to
- Answers for `?seed=1`: scratchpad `solve5.mjs <station> <attempt> [level] [step]`.
  First-attempt answers: 7 `check, load, fill, save, drop, next-new`; 8 `reads 5, waits 5, old 0`.
- Use `find role button click --name Start --exact`: without `--exact` it also matches "not started".
- After a CSS or JS edit, the service worker still serves the old file: unregister it and clear caches in the test browser, then reload.

## Checks
- No JavaScript file changed, so no `node --check`.
- `node --test tests/a/*.test.mjs`: 60 pass, 0 fail.
- `game/content/`, `game/sw.js`, `game/art/index.json` restored. Browser session closed, server on 4315 stopped.
