# a-turned notes

Turned ruling: **pass**. One CSS fix, on the map (point 4).

Phone with touch, `?hook=1&seed=7`, Chrome through Playwright.

## 1. Wrong rulings, turned

Each cell: whole lines of ruling text shown / lines there are. Every cell is a pass: Retry whole, the wrong-answer sentence whole without scrolling, no overlap, text box scrolls by finger with its shade when it has more, right answer reached by scrolling the board.

| Station (template) | 844x390 | 740x360 | 667x375 | 932x430 |
| --- | --- | --- | --- | --- |
| L04-S05 step 1 (mark) | 8/10 pass | 7/10 pass | 7/10 pass | 10/10 pass |
| L01-S02 (order) | 8/22 pass | 7/22 pass | 7/22 pass | 10/20 pass |
| L01-S04 (sort) | 8/22 pass | 7/22 pass | 7/22 pass | 10/20 pass |
| L01-S01 (trace) | 8/24 pass | 7/24 pass | 7/24 pass | 10/21 pass |
| L04-S01 (place) | 7/29 pass | 6/29 pass | 7/29 pass | 9/25 pass |
| L03-S04 step 2 (connect) | 7/14 pass | 7/14 pass | 7/14 pass | 9/13 pass |
| L02-S03 (dial) | 8/16 pass | 7/16 pass | 7/16 pass | 9/13 pass |
| L03-S09 (build) | 8/8 pass | 7/8 pass | 7/8 pass | 6/6 pass |
| L04-S05 right ruling | 7/8 pass | 7/8 pass | 7/8 pass | 8/8 pass |

- Dial at 667x375 and some place, sort and build cases: the answer is not all in view at rest; one scroll shows it.
- Build has no right-answer row. The check counted the meters.

## 2 to 6

2. Pass. L04-S05 "See it again" at 844x390 and 932x430: every replay button in view and pressable, replay ends, ruling and Retry come back, board scroll as before. L01-S01 and L01-S02 showed no "See it again".
3. Pass. L04-S05 and L04-S01, 390x844 to 844x390 and back: ruling and Retry on screen each time, right answer reachable.
4. Title, How to play, menu, map, line, card with More (L09-S07), Progress at 844x390 and 667x375. One fault: at 844x390 the drawn map's names were about 7px. Fixed; at 844x390 and 932x430 they are readable, the map scrolls by finger and all 13 lines open.
5. Unchanged: L04-S05 and L04-S01 at 390x844, 360x640, 1280x800 lay out as in `97`, `102`, `104`, `214` to `216` (the wrong picks differ, so some words and tiles do too).
6. Pass. `node tests/journeys/run.mjs`, run once after the CSS change: 11 pass, 0 fail, sideways 844x390 included (`.logs/journeys.log`).

## Changes

- `game/styles/ui.css`: at 500px high or less the drawn map keeps its shape and the view scrolls.

## Left, not fixed

| What | Whose file |
| --- | --- |
| At 844x390 and 932x430 the replay played again is taller than the board's view: its "Taken out / Your call" row starts below it. Its buttons are reachable. Scrolling to that row was not measured | lead B (`src/play/`) |
| At 844x390 the card's "More" sits half below the screen until the view is scrolled (the two-column card is at least 460px high) | `card.css` |

## Checks

- `node --test tests/a/*.test.mjs`: 60 pass, 0 fail (`.logs/a-turned-tests.log`).
- No JavaScript changed, so no `node --check`.
- No page or console errors in the browser runs.
- Stills `220` to `225` (`223` shows the map before the fix).
- Port 4315 was served from inside each script and is closed; `agent-browser` was not used. Scripts: `/private/tmp/claude-502/s/987697445908/scratchpad/a-turned/`.
