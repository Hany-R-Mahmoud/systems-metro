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

## Recheck (after eb31456)
Same setup: Playwright, port 4315, `?hook=1&seed=7`, emulated touch. Result: fail on one item, a three-dial ruling at 360x640. Both faults above are fixed. No page errors, no page scroll. Every picture was looked at, on contact sheets or, where byte-equal to a still above, already seen there.

| Check | Sizes | Result |
|---|---|---|
| L04-S09, four checks failed: all four sentences whole before scrolling; last line reached by touch | 390x844, 375x812, 412x915, 360x640, 844x390 | pass. 360x640 and 844x390 byte-equal to stills 251 and 285 |
| L04-S09 passing build; L04-S05 wrong | 390x844 | pass, byte-equal to stills 272 and 256 |
| L09-S07 wrong (one decimal dial): right number and own number whole | 360x640, 390x844, 844x390 | pass |
| L10-S07 step 1 wrong (one whole-number dial) | same three | pass |
| L03-S01 step 1 wrong (two dials) | same three | pass |
| L10-S02 step 1 wrong (three dials) | 390x844, 844x390 | pass |
| L10-S02 step 1 wrong | 360x640 | **fail**: the third dial (Average), right and own number, is below the fold |
| Right dial answers, the four stations above | same three | no fault. L09-S07 byte-equal to stills 249, 266, 283; `settle()` only matches when a "Right:" line is filled |
| K4 on L04-S03 (write-through case, reached by Retry), wrong and right | 360x640, 390x844 | pass: label once, last line reached by touch. At 360x640 the K4 sentence is whole before scrolling; at 390x844 the wrong ruling shows it up to "while the", then needs a scroll |
| Phone turned 390x844 to 844x390, L09-S07 wrong ruling open | | pass: right and own number on screen |

Open: at 360x640 the three dials with "Right:" lines are taller than the board; `settle()` shows the list from its top. Scrolling the board to the third dial was not tried. The greyed-out sliders and their buttons take much of that height. Families with more dials than three were not opened.

Stills: 300 (four sentences, 390x844), 301 (L09-S07, 360x640), 302 (after the turn), 303 (two dials, 360x640), 304 (the three-dial fail). In 301 and 302 the player's number reads 0.0987: the test typed that, because `setDial` in `tests/journeys/player.mjs` counts decimal places from the number it is given (0.987, three places, on a four-place dial). It is not a game fault.

### After 317c377 (spent slider rows hidden) and 08388a6 (replay)
Result: dials fail, replays fail. Every picture was looked at, on contact sheets.

**Three dials, L10-S02.** Wrong at 360x640, 390x844, 844x390: every right number and own number whole. Right at 360x640: readable, ticked, no overlap, no jump. After Retry the three sliders are back, and plus, minus, a tap and a drag work by touch. L10-S08 and L03-S01 pass with near values at 844x390; L08-S07 (two dials at first) passes at all three sizes.

**L10-S07 right, 360x640.** The ticked number starts 73 px under the board area; a swipe reaches it. `settle()` moves only for "Right:" lines.

**Every family with several dials.** 35 of 35 covered (the 34 listed and `percentile-read`), none left out, at 360x640 and 844x390, three-dial ones also at 390x844; `lease-handover` three dials on a replayed station. Wrong value: the largest a slider takes, one last place off on wheels. `load-estimate` and `queue-backlog` at 844x390 come from the near-value run (the test could not type the largest value there). No overlap anywhere. A swipe reaches every miss below.

| Miss | 360x640 | 844x390 |
|---|---|---|
| Cause steps, no "Right:" line by design, so the board stays on the drawing and the numbers set are all below it: `alert-timer-cause` L10-S05, `availability-cause` L09-S07, `backoff-times-cause` L09-S03, `bucket-gate-cause` L02-S08, `least-conn-cause` L03-S03, `pool-size-cause` L09-S05, `quorum-pick-cause` L06-S06, `quorum-size-cause` L08-S06, `shard-place-cause` L06-S04, `weight-share-cause` L03-S02 | 143 to 231 px under | 87 to 182 px under |
| `lamport-stamp` L08-S02, six dials | 125 px | 75 px |
| `vector-stamp` L08-S03, six dials | 124 px | 75 px |
| `fanout-count` L07-S02, five dials | 66 px | 17 px |
| `load-estimate` L10-S08, three dials, largest values ("Right:" wraps) | 42 px | not measured with largest |
| `group-share` L07-S05, four dials | 8 px | none |

At 915x412 the slider rows stay (the rule is under 900 px wide); L10-S02 there still shows all numbers.

**Replays.**
- L07-S06 step 3, 360x640 and 390x844: its one picture is whole, nothing cut. Pass.
- L04-S05 step 1, 844x390, first play and "See it again": "Taken out / Your call" starts below the board area; a swipe reaches it. Pass.
- Same, "See it again", last picture: **fail**, the "Back to the answer" button needs 161 px and has 144, so the end of the word is lost (still 306). `src/play/replay.css`, the `[data-ga-action="back"]` no-wrap rule in the turned-phone column.
- 1280x800 without "Your call", L04-S06 step 2: "Taken out" A and B read clearly, no overlap. L04-S05 step 2 shows "To leave" in its place, also clear.
- After 93d0ed8 the button passes: "See it again" to its last picture at 844x390 and 932x430 (words on two lines), 740x360 (one line), and the first play at 844x390 ("Next"): whole, inside the button, on screen, nothing over it, a tap closes the replay.
- At 390x844 it is one line as before (the change is inside the turned-phone rule). Still 306 is now the fixed screen.
- The lead leaves the cause-step and six-dial misses as they are: many right answers, the reasons stand in the ruling, and a swipe reaches them.

**Journeys** (after 08388a6): `--size 390` 6 of 6 (the turned phone among them), `--size 1280` 5 of 5.

Stills: 304 now the fixed three-dial screen, 305 a cause-step miss (L09-S07, 360x640), 306 the "See it again" button, fixed.
