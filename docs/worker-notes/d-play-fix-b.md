# Fixes from the screen play of the cause steps: lines 7 and 8

Families: `offset-resume-cause` (L07-S05), `prefetch-window-cause` (L07-S06), `vector-order-cause` (L08-S03),
`quorum-size-cause` (L08-S06). No answer key, accepted answer or `correct` changed. Not played on a screen again.

## "Lead D" points of `c-cause-play.md` and the dispatcher list

| Point | State |
| --- | --- |
| L07-S05, L08-S03, L08-S06: no replay | fixed: `replay` and `view.replay` for all three; offset and quorum also got a diagram |
| L07-S05, L07-S06, L08-S03, L08-S06: wrong ruling same as right | fixed by `judge` notes |
| L07-S05: "Pay records 5" reads as a count | fixed: "Pay messages: number 5" |
| L07-S05: 2 saves asked, 4 places offered | fixed: the fact "Commits" says the limit counts both groups; 3 or 4 gets "3 commits chosen, at most 2 in all." |
| L07-S05: no line on how to place a card | fixed: "Tap a group, then a card" in the same fact |
| L07-S05: record, member, save, skip against the ruling | fixed: message, consumer, commit, lose. The card and K715 still say "record" and "member" (rules and card left alone); the strip label says "Messages (log records)" |
| L07-S06: limit has no unit | fixed: dial unit "messages" |
| L08-S03: "order X and Y" does not say either will do | fixed: "X happens before Y, or after it" |
| L08-S03: "gauge", "counts" against "process" | fixed: board says "vector" and "process"; the gauge names Dam, Mill, Pier stay |
| L08-S03: the hint line says "part" for an event | not fixed, because it is the connect template's text (lead B) |
| L08-S06: "machines" against "node" | fixed: "nodes" on the board; answer field stays `machines` |
| L08-S06: too many machines gets no reason | fixed: a note says it uses more than the fewest, without the number |
| L08-S06: "they" for one; "Racks none" | fixed: "a lost node cannot vote"; no racks fact when a case has no racks (`rackText` is now `rackFacts`) |
| L08-S06: retry jumps to a rack and 4 more | fixed: level 0 loses 1 to 3 single nodes; racks are level 1 |

Later step: all of L07-S05 now says "message" and "consumer": card, K704, K713, K714, K715, `group-share`,
`offset-resume` and `offset-resume-cause`. This replaces the "card and K715 still say" remark above.
Data field names (`records`, `members`) are unchanged.

## Level 0 of the other families

No jump of the same kind: `offset-resume-cause` and `vector-order-cause` level 0 keep the shape of the first case.

## Limitation

`tests/d/check.mjs` asks for 20 different level 0 cases. With single nodes there are only 3 different losses, so
`quorum-size-cause` also varies "Nodes on offer" (9 to 15), which changes no answer: 21 cases, 3 answers.

## Checks

`node tests/d/check.mjs --family <name>` and `node tests/b/check-view.mjs <path>`: 0 failures for the four.
`.logs/replay-play-b.mjs` runs the three replays on all written cases and 200 seeds at both levels.
