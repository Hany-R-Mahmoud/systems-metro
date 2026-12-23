# Look at the new replay drawings, part R3

Phone 390x844, real game, `?seed=1&hook=1`, cause step opened with the hook. Replay stations L08-S06 (step 2) and L09-S05 (step 3); words stations L06-S04 (step 3) and L06-S06 (step 2). Replay frames were read with Step.

Cases: L08-S06 `quorum-size-cause-01` (wrong: 2 nodes, 1 vote), retry `quorum-size-cause-seed-3350979458` (right: 7 nodes, 4 votes). L09-S05 `pool-size-cause-03` (wrong: Pay 12, Search 0), retry `pool-size-cause-seed-3083998131` (right: Pay 6, Search 4).

## 1. Before Run

| Station | Answer | Drawing above controls, all reachable, nothing cut | Board scrolls |
| --- | --- | --- | --- |
| L08-S06 | wrong | yes: drawing, both sliders with -/+, Run all in view | no |
| L08-S06 | right (retry) | yes | no |
| L09-S05 | wrong | yes: drawing, both sliders with -/+, Run all in view | no |
| L09-S05 | right (retry) | yes | no |

## 2. During the replay and at its end

| Station | Answer | Whole drawing in view; names, numbers, marks | Captions |
| --- | --- | --- | --- |
| L08-S06 | wrong | whole and clear; the tick on Candidate A sits on the arrowhead | readable with Step; without it 0.8 s each (timed), ruling after about 4 s |
| L08-S06 | right | same | same |
| L09-S05 | wrong | whole and clear; load bar, "!" and "N of M busy" do not cover names | readable with Step |
| L09-S05 | right | same | readable with Step |

## 3. Does the drawing show the reason

| Station | Answer | Shows it | Why | Agrees with the ruling |
| --- | --- | --- | --- | --- |
| L08-S06 | wrong | yes, for the two leaders | "All up, voters split: A gets 1, B gets 1. Both lead", cross on B. But see new fault 1 | yes: "With 1 of 2 votes, two candidates can both lead one term." |
| L08-S06 | right | yes | "A asks the 4 still up and gets 4: A leads", "All up, A gets 4: 3 left for B. No second leader". Why not fewer nodes is not shown | yes: "4 nodes left, 4 votes to lead: a leader is elected." "No term can have two leaders." |
| L09-S05 | wrong | yes | "Pay pool is full at 12: more Pay calls are refused" (40 slots wanted), then "Search pool has no slots: every Search call is refused" | yes: "Search pool: too small for its normal load." "12 slots in the two pools, 12 to share." |
| L09-S05 | right | yes | "Pay pool is full at 6: more Pay calls are refused" from the code's caption list, then "Search keeps its own 4 slots: it still holds" (seen) | yes: both "big enough", "10 slots in the two pools, 12 to share." |

## 4. After the ruling

| Station | Answer | Covered |
| --- | --- | --- |
| L08-S06 | both | Board is scrolled down: ask and facts are out of view. Drawing is back without badges or marks. Ruling text is a small scroll box, the next line cut with a fade. Retry and Next in view. Same as known lead A points |
| L09-S05 | both | Same: the call rates and times are out of view while reading the ruling. About three lines of the ruling show |

## Old confusing lead D points

| Station | Old point | Now | Words on the screen |
| --- | --- | --- | --- |
| L06-S04 | "S1" in ask and facts, "Shard 1" in drawing | fixed on the cause step (step 2 still says "S1", "S2", "S3" throughout) | "Set where Shard 2 and Shard 3 start: ..."; ruling for 13 and 27: "Shard 1, Shard 2, Shard 3 hold 1, 4, 4 keys; at most 3 each." "The query asks Shard 1 and Shard 2." |
| L06-S06 | replay and verdict ended on the waiting line, which passed | fixed | last caption "Wrong: a read can miss a write"; ruling: "Waiting: 104 ms in all, 160 ms allowed." "A read can miss a write." The why (R + W more than N) is only in the rule text below |
| L08-S06 | no replay | fixed | five captions, "2 nodes, all up" to "A term can have two leaders" |
| L08-S06 | wrong ruling same as right one | fixed | "1 node left, 1 vote to lead: a leader is elected." "With 1 of 2 votes, two candidates can both lead one term." |
| L08-S06 | board "machines", ruling "node", "members"; nothing about "fewest" | better | board and ruling say "nodes"; a source rule still says "members". "It uses more nodes than the fewest that can meet the ask." is in the code (not played) |
| L08-S06 | retry jumped to 1 rack and 4 more, 7 racks | fixed for this seed | "still elect after losing 3 nodes", no racks |
| L09-S05 | no confusing lead D point | - | (small ones seen gone: "+0% spare", "its load", no replay) |

## New faults

| # | Owner | Station | Seen | Case | Weight |
| --- | --- | --- | --- | --- | --- |
| 1 | Lead D | L08-S06 | Last frame puts a tick on "Still up" for 2 nodes, but 2 is too few (3 are needed). The tick only means "not more than needed" (`replay` in `solve.js`) and has no key. The ruling says nothing about the node count | `quorum-size-cause-01`, 2 and 1 | confusing |
| 2 | Lead B | L08-S06, L09-S05 | Boxes change places for the replay and go back at the ruling ("Still up" bottom left to top right; L09-S05 row to column) | all played | small |
| 3 | Lead B | L08-S06 | Tick on Candidate A covers the arrowhead | all played | small |
| 4 | Lead B | L09-S05 | Red dot on the active pool has no key | all played | small |
| 5 | Lead D | L09-S05 | "3.75 of 4 busy" (part of a slot); "0 of 0 busy" for a pool with no slots | retry; wrong case | small |
| 6 | Lead A | L08-S06 | Two-sentence captions stay 0.8 s | `quorum-size-cause-01` | small |
| 7 | Lead A | L06-S04 | Fact label "A start" breaks into two lines in a narrow column | `shard-cause-03` | small |

## Not seen

- Real taps and drags, keyboard, reduced motion, Safari, Firefox, desktop size.
- L08-S06 rack cases, and the too-many-nodes answer. L09-S05 cases with spare.
- L09-S05 right replay: frames 2, 3 and 5 were not looked at as pictures.
- L06-S04 and L06-S06: tempting answer only; the replays were not stepped through (L06-S06 captions read as screen text).
- Whether the board can be scrolled back up after the ruling.
