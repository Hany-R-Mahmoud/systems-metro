# a-full notes

Status: points 1 to 11 done or answered. Uncommitted on `a/core` (merged `lead/a-shell` twice, up to `0e6eaaa`).

## Counts for 1

| Check | 1280x800 | 390x844 |
| --- | --- | --- |
| Opened / card drew / picture loaded / diagram drew | 114 | 114 |
| Start on screen / first challenge with Run on screen | 114 | 114 |
| Console errors, sideways scroll | 0 | 0 |
| Card text wider than its box | 0 | 0 |
| Card points cut | 0 | 4 (fixed, rechecked) |

Lines 11 and 12 were reopened on desktop after the first merge; the phone run was made after it. The sweep was not rerun after the second merge or after the `card.js` / `play-host.js` changes (the four cut cards, L04-S01 and L05-S02 were rechecked).
Script flags that are not faults: the node count badge (`×4`) hangs out of its box by design; "Run past box" on the phone is a `display: contents` parent.
Looked at: L05-S07 (longest name), L01-S09 (most rules), L09-S06 and L13-S07 (largest diagrams).

## Faults

| Station | Size | What | Whose file |
| --- | --- | --- | --- |
| L02-S03, L08-S05, L11-S05, L11-S07 | phone | card points cut by 16px after More: fixed, pictures shrink to 64px (`is-tight`) | mine |
| map, any save | both | hint always said "start with line 1": fixed (next line, or "All lines are done.") | mine |
| last line's card | both | Back skipped the network card: fixed in `game.js` | mine |
| L04-S01 | phone | right-answer list under the sheet: fixed in `ui.css` (7) | mine |
| L05-S02 and others | phone | nothing showed that there is more before Run: fixed, `.sm-ui-play-more` (10) | mine |
| L02-S07 step 1 (`mark`) | phone | `order-items-price` cut inside `.sm-play-tray` (its own `overflow: auto`), no cue from the host | `src/play/` tray rule |
| L02-S04, L02-S08, L03-S02, L03-S03, L04-S08 | phone | after the ruling the board rests scrolled down, question gone or cut through a line (11) | `src/play/frame.js` about line 221: the `sized` ResizeObserver does `box.scrollTop += work.top - box.top` once locked |
| 27 cards (desktop 10) | phone | a diagram label overlaps an arrow head; none overlaps a box or a label (6) | `src/board/layout.js` `labelSpot` (avoids boxes and labels, not heads) |
| 69 cards (desktop 19) | phone | at least one link label is not drawn at all (`labelSpot` returns null) | `src/board/layout.js` |
| L13-S01 | phone | "look up" on its arrow head, "miss, save" away from its arrow | `src/board/layout.js` |

## Answers

- 2: 13 line pages x none / some / all done, both sizes: names, pictures, states, last station: no fault.
- 3: nothing / one / twelve / all done, both sizes: line states and suggestion right after the hint fix. New strings `map.next`, `map.allDone` live as fallbacks in `main.js`; add to `i18n/en.json` if wanted.
- 4: L01, L04, L10, L13 from a real save with two other lines done: "3 of 13", this line counted. The still's "0 of 13" is how the still was made (forced screen on an empty save; the rings are always ticked). Not a real fault.
- 5: card comes once after the line's card; not after reload, `#/done`, or a replay.
- 7: after the ruling the question head is hidden, the diagram drops to 240px minimum, listed pieces take one line: three wrong rows seen without a scroll. L04-S01 is the only `place` station in the content, so the "two other stations" check could not be done.
- 8: the three line 11/12 cause rulings read on the phone. `19 min 50 s` (put into the thief badge by script) stays on one line and covers nothing, both sizes.
- 9: no code (fallback removed as told). `index-pages-cause` and `stampede-guard-cause`, wrong and right: outcome sentences once, above the rule, no scroll.
- 10: 15 of 173 first and second steps at 390 had a control hidden at open (12 first, 3 second; one case each, seed 1, counted before the second merge): L01-S04#1, L01-S08#1, L02-S07#1, L03-S03#1, L04-S01#1, L05-S02#2, L05-S03#1, L05-S07#1, L06-S08#1, L07-S02#1, L08-S03#1, L08-S05#2, L09-S04#1, L10-S07#2, L11-S06#1. All but L02-S07#1 now show the line and shade above Run. The cue takes no touches; scrolling to the end was not rechecked by script.
- 11, ruling size: outcome sentences are whole on screen (L07-S06, L08-S06 seen; L07-S05, L08-S03 by length, two short lines). Size left.
