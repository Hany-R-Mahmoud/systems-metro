# a-fix-boards

Four board faults from the blind reviewers. Only `game/src/play/` and one check changed.

## Faults

| Fault | Station, size | Before | After |
|---|---|---|---|
| 1 sort tray | L01-S08, 390x844 | tray 160, 160, 150 px (open, half, full); 2 of 3 bins; "More below" on bin and cards | tray 180, 130, 80 px; 3 of 3 bins; page fits, no sign |
| 1 sort tray | L11-S08, 390x844 | tray 150 px with 94 px of cards | tray 130 px (20 px of it is the sign's row) |
| 1 sign | L01-S04 360x640, L04-S01 390x844 | pill on what stands above the tray | row of its own on the tray's upper edge |
| 1 sign | L01-S08, 844x390 | pill on the left part's foot | full-width band at the left part's foot |
| 2 mark tray | L04-S05, 390x844 | tray 398 px | 159, 134, 206 px (open, half, full); free room is plain page |
| 3 trace | L01-S01 390x844, L01-S09 1280x800 | unlinked tap shows nothing | the `trace.cannot` sentence under the walk; the node shakes |
| 4 card text | `mark` | 24 px up to 3 letters, else 13 px, mixed on one board | 24 px only when every label of the board is short |

`order`, `sort`, `place` and the strips had one text size already.

## How it works

- "More below": `drag.js` still sets `has-below` on Run; `play.css` draws the words in the tray's `::before` when the
  tray sticks (`is-signed`), in the frame's `::after` beside a turned phone's column, else over Run as before. The row
  is there as long as the tray sticks, so nothing jumps.
- Sign in the middle of the tray (L11-S08): the pill was placed by a measured offset (`--over`), re-measured only on a
  resize or a scroll, so it could go stale. Not reproduced (seeds 1 to 6 put it right); the offset is gone.
- `sort` on a phone: third grid row is `max-content`, as in `mark`, `order` and `trace`. Without it a host with a set
  height squeezes the tray once its 150 px floor is gone.

## Check changed

`sort.check.mjs`, "a sort tray with more cards than fit": viewport 358x620 became 358x400. The eight cards now fit at
620, so nothing was cut there. The assertions are the same.

## Known

- A sort board with every card placed keeps one empty dashed box (the place for "Back to tray").
- On a turned phone the band cuts whatever scrolls under it at the foot of the left part, as the screen edge does.
- A tray with a sticking foot is 20 px taller than its cards, also on `trace`.

## Not looked at by eye

- A `mark` board with several trays (L02-S01), `order` at 360x640, 844x390 and 1280x800, `place` at 360x640 and 844x390.
- The turned-phone band after its last edit (an 8 px shadow under it, against content showing below it).
- A real phone, Safari, Firefox, a screen reader.
