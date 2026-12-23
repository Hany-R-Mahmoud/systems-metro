# a-line4 notes

Status: done. Line 4 was played to its line-complete card (brief a-line4b). No shell fault left open unless the station 8 line below is judged the shell's.

## Faults
| Station | What happened | Whose | State |
| --- | --- | --- | --- |
| 5 step 2, 390x844, ruled | The spent card tray (`mark`, cause step: no right answer to show) stayed, and the Right/Wrong strip was cut off under the board | A (`styles/ui.css`) | fixed, seen with "Wrong" |
| 1, 390x844, ruled | "Database" wraps mid-word on its node (also in a-clean) | B (`place`), C (board) | open |
| 8, 390x844, ruled | The third dial ("Old answers") is under the ruling; the board scrolls but nothing shows that. Not fixed: sizes are not judged in this round | A or B, lead to choose | open |
| 9, both sizes, ruled | "Select a part to see what one does." stays although the parts are disabled | B (`build`) | open |
| 9, both sizes | Uptime reads 0.9899999 and 0.9998999 | C (format) | open |
| 9, 1280x800, ruled | A rule's source reads "This package: the Build Under Load model", which means nothing to a player | D (`requirements.json`) | open |

## Seen in the second round (a-line4b, `?seed=1`, no hook)
- Stations 1 to 6 were marked done by writing the save (`systems-metro:v1`) in the test browser, not played again.
- 390x844: stations 7, 8 and 9 (passing build) right answers and rulings; line-complete card once ("All 9 stations are done. 1 of 13 lines complete."); map shows line 4 9 of 9; a reload keeps it; station 1 again deals a level 1 case, and its Next goes to the station list with no second line-complete card.
- 1280x800: stations 1, 5 (both steps) and 9, first cases, right answers.
- Console and page errors: nothing printed at any read.

## Seen to work (390x844, `?seed=1`, no hook)
- Station 5 step 1: wrong run, replay by itself, with Step, with Skip; ruling only after it ends; Retry; right answer; Next into step 2.
- Station 5 step 2: wrong and right answer; Back in the middle of a replay gives the card, no ruling, no console message, and the station starts cleanly.
- Station 5, reduced motion: still table and Next, then the ruling.
- Station 5, 1280x800: replay (level 1 case). Stills: `s5-mid-m.png`, `s5-mid-d.png`, `s5-still-m.png` in the scratchpad `codex-debug-screenshots/a-line4/`.
- Stations 1, 2, 4, 6 right answers; 3 and 4 also a wrong answer first and Retry (on 4 the right answer after Retry led to Next).
- Console and page errors: empty at each read (after station 5 parts, and at the end after station 6).

## How to
- Answers for `?seed=1`: scratchpad `solve5.mjs <station> <attempt> [level] [step]`.
  First-attempt answers: 7 `check, load, fill, save, drop, next-new`; 8 `reads 5, waits 5, old 0`.
- Use `find role button click --name Start --exact`: without `--exact` it also matches "not started".
- After a CSS or JS edit, the service worker still serves the old file: unregister it and clear caches in the test browser, then reload.

## Checks
- No JavaScript file changed, so no `node --check`.
- `node --test tests/a/*.test.mjs`: 60 pass, 0 fail.
- `game/content/`, `game/sw.js`, `game/art/index.json` restored. Browser session closed, server on 4315 stopped.
