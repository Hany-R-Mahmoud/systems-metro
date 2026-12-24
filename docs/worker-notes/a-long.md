# a-long: the longer rule sentences of amendment 11 in the ruling on a phone

Result: fail, on one ruling: the failing build at 390x844. The longer rule sentences themselves can all be read to the last line.

## How it was run
Playwright on `systems-metro/game`, port 4315, `?hook=1&seed=7`, touch at 360x640, 390x844 and 844x390. Answers by taps, text scrolled by a synthetic touch gesture. No page errors, no page scroll. Stills: `systems-metro/production/evidence/greybox/240-long-*` to `290-long-*` (`-end` is after scrolling). All 51 were looked at, on contact sheets.

Stations: L04-S05 step 1 (K6), L04-S02 step 1 (K3), L09-S07 step 1 (K7), L04-S09 (build: `under` and `over` fail, `pass` passes).

A pass means: verdict and Retry or Next whole, every wrong-answer sentence whole without scrolling, the last line reached by touch, "Simplified model" once and only where it belongs.

"Lines" is whole text lines seen before scrolling, of all lines in the box. The count includes the label, the wrong-answer sentences, source names and "This station is done." A line under the bottom shade counts.

| Station, ruling | Rules shown | Size | Lines | Pass or fail |
|---|---|---|---|---|
| L04-S05 wrong | K6 | 360x640 | 8/10 | pass |
| L04-S05 wrong | K6 | 390x844 | 5/10 | pass |
| L04-S05 wrong | K6 | 844x390 | 8/10 | pass |
| L04-S05 right | K6 | 360x640 | 7/8 | pass |
| L04-S05 right | K6 | 390x844 | 5/8 | pass |
| L04-S05 right | K6 | 844x390 | 7/8 | pass |
| L04-S02 wrong | K2, K3 | 360x640 | 8/13 | pass |
| L04-S02 wrong | K2, K3 | 390x844 | 5/13 | pass |
| L04-S02 wrong | K2, K3 | 844x390 | 7/13 | pass |
| L04-S02 right | K1, K2 | 360x640 | 8/11 | pass |
| L04-S02 right | K1, K2 | 390x844 | 4/10 | pass |
| L04-S02 right | K1, K2 | 844x390 | 7/11 | pass |
| L09-S07 wrong | K7 | 360x640 | 7/7 | pass |
| L09-S07 wrong | K7 | 390x844 | 5/6 | pass |
| L09-S07 wrong | K7 | 844x390 | 7/7 | pass |
| L09-S07 right | K7, K8 | 360x640 | 9/13 | pass |
| L09-S07 right | K7, K8 | 390x844 | 5/11 | pass |
| L09-S07 right | K7, K8 | 844x390 | 8/13 | pass |
| L04-S09 under | K10, K11, K8 | 360x640 | 9/31 | pass |
| L04-S09 under | K10, K11, K8 | 390x844 | 5/29 | **fail**: 2 of 4 wrong-answer sentences whole |
| L04-S09 under | K10, K11, K8 | 844x390 | 8/31 | pass |
| L04-S09 over | K12 | 360x640 | 9/9 | pass |
| L04-S09 over | K12 | 390x844 | 5/8 | pass |
| L04-S09 over | K12 | 844x390 | 8/9 | pass |
| L04-S09 pass | K7 to K12 | 360x640 | 9/43 | pass |
| L04-S09 pass | K7 to K12 | 390x844 | 5/39 | pass |
| L04-S09 pass | K7 to K12 | 844x390 | 8/43 | pass |

"Simplified model": on the ruling for L04-S05, the L04-S02 wrong answer and L09-S07; not on the L04-S02 right answer (K1 and K2 are exact); on L04-S09 once, on the board, not repeated in the ruling.

## Faults (no game code changed)
1. 390x844, L04-S09, four checks failed: the third sentence is cut and the fourth is hidden (stills 268, 269). `systems-metro/game/styles/ui.css:110` holds the sheet to 40% of the height, and the pose and the button below the text take part of that. The smaller 360x640 shows all four (still 251), since it gets 56% (line 212) and the button sits beside the verdict.
2. Same cause, smaller effect: at 390x844 only 4 or 5 whole lines show, against 7 to 9 at the other two sizes.
3. Seen, outside this brief's checks: on L09-S07 after a wrong answer, "Right: 0.9970" is not on screen at 360x640 or 844x390 (stills 248, 282); at 390x844 it is. `settle()` in `systems-metro/game/src/ui/play-host.js` has no case for `dial`. Scrolling the board to it was not tried.

## Not covered
- K4's new sentence: L04-S02 names K3 only in the case played; K4 was not opened on L04-S03.
- A real finger on a real phone.
