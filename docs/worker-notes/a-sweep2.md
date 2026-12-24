# a-sweep2 notes

Result: **fail**, on one card only: L09-S09 at 360x640 cuts two box names in its diagram. Both faults of the first sweep are gone.

Build: `http://127.0.0.1:24724/game/index.html?seed=1`, fresh session per size. No product file changed, nothing built, no server started or stopped.
Scripts and rows: `cards.mjs`, `history.mjs`, `cards-<w>x<h>.json` in `/private/tmp/claude-502/s/987697445908/scratchpad/a-sweep2/`.

## 1. Cards (114 at each size)

| Check | 360x640 | 390x664 | 390x844 | 1280x800 |
| --- | --- | --- | --- | --- |
| Opened / card drawn | 114 | 114 | 114 | 114 |
| Cards with More | 111 | 104 | 85 | 1 |
| Points cut, any page | 0 | 0 | 0 | 0 |
| Fewest rule lines on the first page | 5 | 6 | 6 | 5 |
| Station picture loaded and seen (smallest side, px) | 114 (52) | 114 (52) | 114 (96) | 114 (160) |
| Diagram shown / hidden | 114 / 0 | 114 / 0 | 114 / 0 | 114 / 0 |
| Cards with a diagram fault | **1** | 0 | 0 | 0 |
| Start on screen, every page | 114 | 114 | 114 | 114 |
| Cards with wide text | **1** | 0 | 0 | 0 |
| Sideways scroll | 0 | 0 | 0 | 0 |

390x844 and 1280x800 against the first sweep: More and diagram box counts are the same station by station; cut, Start, wide and sideways are no worse.

## 2. Address and history (1280x800)

| Run | Every move named | Press swallowed | Map | Back | Forward |
| --- | --- | --- | --- | --- | --- |
| 20 cards by address | yes | no | yes | yes | yes |
| 60 cards by address | yes | no | yes | yes | yes |
| 60 real presses (20 line, 20 station, 20 Map) | yes | no | yes | yes | yes |

"Yes" for Back and Forward: the screen changed and the address names it.
Where Back lands after Map: on the title in the 20-card and real-press runs, because Map walks back to the earlier map entry; on the card (L07-S06) in the 60-card run, where that entry is more than 40 back.
The real-press run used cards, not Next (Next only follows a right answer).
In an earlier try under load one address move of 60 showed an empty screen at 200 ms; the rerun, which rechecks after 2 s, had none.

## 3. Errors

Console errors 0, page errors 0, 4xx/5xx requests 0, in all four card sweeps (about 650 requests each) and the three history runs.

## Faults

| Station | Size | What | Whose file |
| --- | --- | --- | --- |
| L09-S09 | 360x640 | two box names read "Zone 1: app and..." and "Zone 2: app and..." (whole at 390x664 and up). Flagged in the first sweep too | board B (`src/board/`) |

Seen, not counted: on short phones the last page's pager button reads "Back" between Sources and Start, under a top bar that also has "Back".

## Not done

- Start was checked as on screen, not pressed, on the 114 cards: no first challenge or Run check this round (last round: L05-S09 and L13-S04 had Run below the fold at 360x640). To do it, add the `start` step from `../a-sweep/sweep.mjs` to `cards.mjs`. Stopped at the step cap.
- History runs at 1280x800 only.
