# c-cause-play L78

Cause steps of L07-S05, L07-S06, L08-S03, L08-S06, opened by address with `?seed=1&hook=1` (`#/L07-S05/3`, `#/L07-S06/3`, `#/L08-S03/3`, `#/L08-S06/2`). The cause step is step 3, not 2, on the first three. Look only, nothing fixed.

## Can a new player read the step (390x844)
| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L07-S05 (`offset-resume-cause-06`) | mostly: "Pay records 5" reads as a count | yes | mostly: no visible line says to pick a group, then press a card; both groups offer 2 places while the ask allows 2 saves in all |
| L07-S06 (`prefetch-window-cause`, first case) | yes, six facts | yes | yes: one slider and Run; the limit has no unit ("messages") |
| L08-S03 (`vector-order-cause-04`) | yes | mostly: "order Mill t1 and Pier t6" does not say either order will do | yes: "tap one and then the other" |
| L08-S06 (`quorum-size-cause`, 1 machine) | mostly: "Racks none" is not explained | yes | yes: two sliders and Run |

No fault blocks play: every step could be answered, retried and left with Next.

## Lead D (words, cases, `judge`)
| Station, size | Seen | Case | Weight |
| --- | --- | --- | --- |
| S05, S03, L08-S06, both | No replay. After Run the ruling is up with the board unchanged, so nothing shows the skip or rerun, the new vector counts, or the two leaders. `solve.js` of these three has no `replay` export. | `offset-resume-cause-06`, `vector-order-cause-04`, quorum 1 machine | confusing |
| All four, both | The wrong ruling is the same text as the right one. It never says what this answer caused (record 2 skipped; idle with M7 waiting; 9 MB in 8 MB; Dam t2 now before Pier t5; two leaders with 2 machines and 1 vote). | all played | confusing |
| S05, both | "Pay records 5" means record 5 is the pay record; it reads as five pay records. | `offset-resume-cause-06` (retry: "Pay records 16") | confusing |
| S05, both | Ask: "at most 2 saves". Board: "0 of 2" on each of two groups, so 4 places. By `judge`, 3 or 4 saves is just "Wrong" with the generic ruling (read from code, not played). | `offset-resume-cause-06` | confusing |
| S05, both | Board: "record", "member", "save", "skip". Ruling: "message", "consumer", "confirms", "lost", "at-most-once", "at-least-once", "committed offset". | all | confusing |
| S03, both | Board: "gauge", "counts". Ruling: "process", "position by position". The hint line says "part" for an event. | `vector-order-cause-04` | small |
| L08-S06, both | Board: "machines". Ruling: "node", "nodes", "members". The ruling says nothing about "fewest", so too many machines would get no reason (not played). | quorum | confusing |
| L08-S06, 390 | Retry jumps from "losing 1 machine" to "losing 1 rack and 4 more machines" with 7 racks (answer 13 and 7). Much harder than the case just failed. | retry case | confusing |
| L08-S06, both | "any 1 machine; they cannot vote" ("they" for one); "Racks none: machines fail one by one" uses a term the card never gave. | quorum | small |
| S06, both | "Prefetch limit" value has no unit on the board. | prefetch | small |

## Lead B (templates, board, replay drawing)
| Station, size | Seen | Case | Weight |
| --- | --- | --- | --- |
| L07-S06, 390 | Replay buffer: 12 slots squeezed so M1 to M5 draw over each other as "MMMMM". Once a message leaves, the buffer row scrolls out of view ("Oldest"/"Newest" cut in half) and only the "Left" boxes show, under the heading "Buffer". So the player sees what left, not what the buffer holds. | first case, limits 2 and 5 | confusing |
| L07-S06, 1280 | Heading "Buffer" sits directly over the "Left" boxes (M1, M2), so they read as the buffer. 12 slots are drawn whatever limit was chosen. | first case, limit 3 | confusing |
| L07-S06, 390 | The outcome line ("Overflow: 9 MB in room for 8 MB", "Idle: nothing to work, M7 still waits") goes away when the ruling comes. The slider returns and nothing visible says idle or overflow. | first case | confusing |
| L08-S03, 390 | The added link from Pier t2 to Mill t3 runs along the same segment and bend as the Dam t2 to Pier t3 link; it can be read as Dam t2 to Mill t3. | retry case (order Pier t1 and Mill t6) | confusing |
| L08-S03, 390 | After the ruling the event boxes shrink and the counts sit on the bottom edge. The named events are not marked on the board at any time. | `vector-order-cause-04` | small |
| L07-S05, 1280 | After the ruling the "Save after its work" group is cut through its cards by the card tray (same on a second run). The picked cards also show solid again in the tray. | `offset-resume-cause-06`, after 2 and 5 | small |
| L07-S05, both | The strip has an unlabelled second row "1 2 3 ..." under record numbers 2 to 8. | `offset-resume-cause-06` | small |
| L07-S05, 390 | "Press to take it out." is for screen readers only; a sighted player gets no line on how cards are placed. | same | small |

## Lead A (shell, ruling sheet)
| Station, size | Seen | Case | Weight |
| --- | --- | --- | --- |
| All four, 390 | The ruling text shows three to five lines in a small scroll box. | all played | small |

Console and page errors: none seen (read at the end of the overflow run, the quorum desktop run and the last S05 run).

## How it was played
- 390x844: wrong, ruling, Retry, right, ruling, Next on all four. Wrong answers: saves of 2 and 5 before the work; limit 2; Mill t4 to Pier t5; 2 machines, 1 vote.
- 1280x800: a right answer and ruling on all four.
- Sliders were moved with their own buttons or arrow keys; cards and events were pressed.
- The limit 5 overflow run was stepped with "Step" (extra run).

## Not played
- The earlier steps of each station, and Next after a station whose earlier steps were done.
- Drag, reduced motion, keyboard-only play.
- Touch target sizes were judged by eye, not measured.
