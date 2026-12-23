# d-L07-L08-cause

## Done

| Family | Step in | Template | Cases | Right answers per case | Belief | Extremes |
|---|---|---|---|---|---|---|
| `offset-resume-cause` (K706, K707, K715) | L07-S05 | mark, two trays | 7 | 1 to 4 tray fillings (under 1%) | Saving before the work is the safe way to avoid a rerun | nothing saved, first records saved |
| `prefetch-window-cause` (K718, K719) | L07-S06 | dial, with `replay` | 6 | 1 or 2 of 12 | The limit only has to cover what one confirmation frees | 1 and 12 |
| `vector-order-cause` (K807 to K809) | L08-S03 | connect | 6 | 1 or 2 messages (under 3%) | A message passes on only its sender's own events | no message, the longest one |
| `quorum-size-cause` (K811, K817) | L08-S06 | dial, two | 7 | 1 of 225 | Half of the machines is enough votes | 1 and 1, 15 and 15 |

`check.mjs --line L07` and `--line L08`: 0 failures. `check-view.mjs` passes for each.

## Choices to review

- Offset: the crash hits during the work on one record; a save takes no time. So a save before a record's work is always wrong. "Pay" records must never rerun.
- Offset: with no pay record, "save every d+1 records" solves it (one case, and no generated case).
- Prefetch: message sizes and a buffer in MB are case data, so a big limit can overflow. Exactly full is allowed. Reaching the answer takes tracing the queue; the smallest right limit is always the most held at one moment.
- Vector: the three named events cannot take the new message. Without that, joining the two named events always wins.
- Vector: one rule still solves every case: send from the first free event after the earlier one, arrive at the last free event before the later one. This follows from the clocks themselves.
- Vector: generated cases follow one story (news of the third gauge reaches the first), over gauges, ticks and time direction. Level 1 has only 24 distinct cases.
- Quorum: the goal is the fewest machines. Without it, "all 15 machines, majority" wins. Without racks it is the formula 2f + 1; racks dealt in turn break it.
- Quorum: a fixed set of cases; `replay` says so. Votes follow the majority rule once the size is found.

Not looked at in a browser.
