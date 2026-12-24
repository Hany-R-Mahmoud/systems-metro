# a-place: `place` rules moved out of `styles/ui.css`

Result: same. No game code changed.

## 1. Ruling, before against after (`?hook=1&seed=7`, L04-S01, case `cp-no-store`)

Real clicks, replay skipped. Wrong answer: browser t2, near the user t1, data t4. Right answer: t1, t3, t4.

| Answer | Size | Screenshot bytes | Visible elements, boxes and main styles | Still |
|---|---|---|---|---|
| wrong | 360x640 | same | same (126) | 214 |
| wrong | 390x844 | same | same (127) | 215 |
| wrong | 1280x800 | same | same (158) | 216 |
| right | 390x844 | same | same (103) | 217 |

At 360x640 the sticky tray covers the first slot until it is scrolled up (both builds), so the run scrolls each slot to the middle before clicking it.

## 2. Signs that say there is more below (before Run, scrolled to the top)

Counts are equal on both builds. The two signs never showed together.

| Station | Size | `.has-below::before` | `.sm-ui-play-more` | Total | Still |
|---|---|---|---|---|---|
| L04-S01 | 390x664 | 1 | 0 | 1 | 210 |
| L04-S01 | 360x640 | 1 | 0 | 1 | 211 |
| L01-S02 | 390x664 | 0 | 0 | 0 (nothing is below) | 212 |
| L01-S02 | 360x640 | 1 | 0 | 1 | 213 |

## 3. `node tests/journeys/run.mjs` (once; `.logs/journeys.log`)

- `pass`: newcomer, retry, line-end, saved, types, each at 390x844 and 1280x800.
- `known sideways 844x390`: mark L01-S06 (`item:logo` under Run), order L01-S02 (`item:data` under a stop button), sort L01-S04 (`item:m1` under the board), place L04-S01 (`item:t1` under the board wires), connect L03-S04 step 1 (tap timeout on `item:R1`).
- `fail`: none.
