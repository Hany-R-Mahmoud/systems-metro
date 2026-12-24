# a-call notes

Status: point 1 done and passes. Points 2, 3, 4 and the L09-S07 card are not done: stopped at the step cap. Uncommitted on `a/core`.

## Changed

| File | What |
| --- | --- |
| `game/src/ui/play-host.js` | `settle()`: after a ruling, `sort` (wrong), `order` and `trace` scroll just enough to show the right answer. Before, the right order was under the sheet on 390x844 |

`sw.js` was not rebuilt (build nothing): run the build before the gate.

## Point 1: one wrong answer, `?seed=1`, 390x844 and 360x640

Every row, both sizes: the sentence shows once, no end line and no "Wrong" box says it again, no wide text, the sheet scrolls, Retry is on screen and is the top element at its centre (not pressed).

| Template | Station | Sentence | True for the answer | Right answer in view |
| --- | --- | --- | --- | --- |
| sort | L01-S04, all to TCP | 3 of 6 are in the wrong group. | yes | yes, after the fix |
| mark | L01-S06, `logo` only | You missed 1 and picked 1 that does not belong. | yes | yes |
| dial | L02-S03, 1 and 0 | Both numbers are wrong. | yes | yes |
| order | L01-S02, all 7 in tray order | 7 of 7 places are wrong. | yes | yes, after the fix |
| trace | L01-S01, 3 stops | 5 of 7 stops are wrong. | yes (4 are missing, 1 wrong) | yes, after the fix |
| connect | L03-S04 step 2, all to A | You missed 2 lines and drew 2 that do not belong. | yes | 390: yes. 360: partly, the third client is one scroll down |
| place | L04-S01, 3 pieces | 2 of 3 places hold the wrong piece. | yes | yes |

Stills 80 to 93. On phones the ask of `sort` (360), `order` and `trace` is now one scroll up. 1280x800 (`order`, `trace`): nothing scrolls.

## Not done

1. Point 2: L04-S05 at 390x664 from the title through to the line.
2. Point 3: L06-S05 `ring-place-cause` replay, picture against caption.
3. Point 4: L04-S05 turned 390x844 to 844x390 and back, then height only to 390x760.
4. L09-S07 card at 360x640 and 390x844 (new fifth point): pages of More, Start on screen, no wide text.
5. `mark`, `place`, `dial` and `connect` were not re-shot after the fix; their path in `settle()` is unchanged.

## Faults left, worst first

| What | Size | Whose file |
| --- | --- | --- |
| `connect`: third pair and its right line are below the sheet | 360x640 | `src/play/connect/` or the shell; one scroll shows it |
| Wording: "5 of 7 stops are wrong" when the player walked only 3 stops; most of the 5 are missing, not wrong | all | `src/play/notes.js` |

## How it was tested

Test server in the session scratchpad on 4315: the game folder, `sw.js` off, the judged answer left on `window.__last`. Answers were tapped through the real buttons with `?hook=1`. Chrome only.

Checks: `node --check play-host.js` passes; `node --test tests/a/*.test.mjs` 60 pass. One earlier test run went through `npm exec`, which fetched a `node` package into the npm cache; nothing changed in the project.
