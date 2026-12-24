# a-rest3 notes

Both points answered. No game code changed. `node --test tests/a/*.test.mjs`: 60 of 60 pass. No JavaScript changed, so no `node --check`.

## Point 1: the two "Lead A" tables of `c-cause-play.md`

390x844, `?hook=1&seed=7`, before Run and at a wrong ruling. The wrong answer is what the script's presses or the starting slider values give, not always the answer of the original table. Every ruling said "Not this time". No console errors.

| Row (station) | Answer | Seen now | Stills | Whose file |
| --- | --- | --- | --- | --- |
| Verdict line only for screen readers (L05-S02, L06-S04, L06-S05, L06-S06) | solved | The line is on the board, beside "See it again" | 183-186 | - |
| No cue before Run (L05-S02) | solved | "More below" and a shade | 182 | - |
| Board scrolled at the ruling (L02-S04, L02-S08) | not solved | The ask is out of view; no line is cut in half now | 187, 188 | lead A, `play-host.js` / `ui.css` |
| The same (L03-S02, L03-S03) | not solved | The ask is out of view; no line is cut in half now | 189, 190 | lead A, the same |
| Ruling text in a small box (L07-S05, L07-S06, L08-S03, L08-S06) | not solved | 124 px, about 5 lines, with a shade | 191-194 | lead A, `ui.css` |
| Ask and facts gone at the ruling (L09-S02, S03, S04) | not solved | Still out of view | 195-197 | lead A |
| Replay frames too fast (L09-S04) | solved | A frame waits for a press (first one held 3 s) | none | - |
| 15 px scroll with no cue before Run (L09-S07) | solved | 3 px over, the shade shows | 199 | - |
| Ask gone and small box (L09-S05, L09-S07, L10-S03) | not solved | Ask out of view; box about 5 lines with a shade | 198, 200, 201 | lead A |
| Cut above Run before Run (L10-S05) | not solved | Board now 105 px too tall (was 8): Limit "-"/"+" cut, Wait below. The shade shows there is more | 202 | lead A, `ui.css`; lead B if the dial layout |
| Ask and readings gone at the ruling (L10-S05) | not solved | Still out of view | 203 | lead A |

Also seen, small: under the sheet the board cuts the "Wrong" mark of L08-S03 (193) and the digit buttons of L10-S03 (201).

## Point 2: L09-S05 step 3, wrong

Both sentences can be reached; nothing to fix. The first is whole at the top with a shade below (204), the second is whole after a 50 px wheel step (205). The box takes focus (`tabindex="0"`). Real finger swipes and keys were not tried.

## Scripts

`/private/tmp/claude-502/s/987697445908/scratchpad/a-rest3/`: `p1.mjs <ids> <first still>`, `p2.mjs`.

## Lead's decision, 2026-12-24

The seven rows marked "not solved" stay as they are. The scroll at the ruling is on purpose (`rest()` in `game/src/play/frame.js`): it starts at the result line so that the answer and its marks are in view, and the result line and the ruling say what was asked and what happened. The ask is one swipe up. The ruling box shows the sentences about the player's own answer first, with a shade when there is more. L10-S05 scrolls before Run, with the shade; lead B may tighten its dial layout, no need before the gate.
