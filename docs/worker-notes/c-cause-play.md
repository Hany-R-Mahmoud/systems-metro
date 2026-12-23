# Cause steps played as a new player: findings

Played 2026-12-23 in the real game on `main` 7674227: the 12 cause steps of lines 2, 3, 5, 6, 7 and 8. Phone 390x844: the answer the tempting belief gives, then a right one. Desktop 1280x800: a right one. Four workers looked and reported; nothing was fixed.

**Result:** nothing blocks play, no wrong verdict was reported, and no console error was seen. No step was unclear to a new player; the ones marked `mostly` are below.

## What matters most

1. **The ruling does not say what the answer caused** (all 12). Lead D's branch `lead/d-content` already returns these sentences for every one of its cause families; they were not on `main` when this was played. Look at them once after that merge.
2. **The result line of a replay is only for screen readers** (seen in lines 5 and 6). A sighted player sees Right or Wrong, never "Reads 437 of 480". Lead A; point 1 covers most of it.
3. **Six of the 12 have no replay** (no `replay` export): L02-S08, L03-S02, L03-S03, L07-S05, L08-S03, L08-S06. Lead D.
4. **Two words for one thing** between the task, the board and the ruling: L02-S04, L06-S04, L07-S05, L08-S03, L08-S06. Lead D.
5. **Replay drawings that hide the reason on a phone:** L05-S02 (cut), L07-S06 (messages on top of each other), L06-S05 (the new node is never on the ring). Lead B.

## Can a new player tell

Written from the phone screen, before the answer key was opened.

| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L02-S04 step 2 (`page-next-cause`) | yes | mostly: "skips" means two things on one screen ("page 2 skips 3 rows", "page 2 skips row 56") | yes: tray press adds a pick, Run |
| L02-S08 step 2 (`bucket-gate-cause`) | yes (the burst numbers have no noun: "4 at 0 s") | yes | yes: two sliders and Run |
| L03-S02 (`weight-share-cause`) | yes: shares and the limit | yes | yes: one slider with -/+ per server, then Run; no running total |
| L03-S03 (`least-conn-cause`) | yes: open counts and five rule chips | yes | yes: one slider with -/+ per server, then Run |
| L05-S02 (index-cause-05) | yes | yes | mostly: cards are half hidden under Run, the fourth card is not in view |
| L06-S04 (shard-cause-03) | mostly: "S2", "S3" in the ask, "Shard 2", "Shard 3" in the drawing | yes | yes: two sliders and Run |
| L06-S05 (ring-cause-03) | mostly: the board does not say who owns a key; D is not drawn on the ring | yes | mostly: nothing shows where the chosen D lands |
| L06-S06 (quorum-cause-02) | mostly: "Waiting allowed 160 ms in all, with the worst copies down" takes two reads | yes | yes: two sliders and Run |
| L07-S05 (`offset-resume-cause-06`) | mostly: "Pay records 5" reads as a count | yes | mostly: no visible line says to pick a group, then press a card; both groups offer 2 places while the ask allows 2 saves in all |
| L07-S06 (`prefetch-window-cause`, first case) | yes, six facts | yes | yes: one slider and Run; the limit has no unit ("messages") |
| L08-S03 (`vector-order-cause-04`) | yes | mostly: "order Mill t1 and Pier t6" does not say either order will do | yes: "tap one and then the other" |
| L08-S06 (`quorum-size-cause`, 1 machine) | mostly: "Racks none" is not explained | yes | yes: two sliders and Run |

## Lead D: words, cases, `judge`

17 confusing, 10 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L02-S08 | 390x844 (1280x800 right answer looks the same) | No replay. After Run the ruling comes at once; nothing shows how many of the bursts or the flood passed. The family's `solve.js` has no `replay` export. | `bucket-gate-cause-02` (4 and 4), `-seed-3256129858` (6 and 6) | confusing |
| L02-S08 | phone | Wrong ruling gives only the general rules ("Picture a token bucket with a ceiling..."). It does not say what this answer caused (bursts refused, or how many of the flood passed). | same | confusing |
| L02-S04 | phone | Wrong ruling gives only the general rule. It does not say where row 56 ended up. | `page-next-cause-04`, two new rows | confusing |
| L02-S04 | phone | Goal says "Skips"; method chip says "page 2 skips 3 rows" (normal offset); ruling says "repeat or be missed". | `page-next-cause-04` | confusing |
| L03-S03 | both | The ruling says "the game's cases never have a tie." The board shows ties: "Server B 2 open" and "Server D 2 open". With 1 close on B the second request meets a tie, and the ruling still says this. The chip says "Ties don't count: the server must be lowest". | `least-conn-cause-seed-234456976` at 1280x800 | confusing |
| L03-S02, L03-S03 | both | No replay. Run goes straight to the ruling (about 0.15 s). Nothing shows who got the requests. Neither `solve.js` has a `replay` export. | all played | confusing |
| L03-S02 | phone | Wrong ruling gives only the general rule. Weights 4 and 4 give each server half, and total 8 against "at most 4"; neither is said. | `weight-share-cause-01` | confusing |
| L03-S03 | phone | Wrong ruling gives only the general rule. It does not say the request went to A (2 open against C's 3). | `least-conn-cause-07` | confusing |
| L06-S06 | both | For R 3, W 2 the last frame and the verdict are "Waiting in all: 104 of 160 ms", which passes. The real reason, "Read: 3 replies, 0 of them took the write", is only a frame in the middle. | quorum-cause-02 | confusing |
| L06-S04 | both | Ask and facts say "S1", "S2", "S3"; the drawing says "Shard 1", "Shard 2", "Shard 3". "S1" is not introduced on the step. | shard-cause-03 | confusing |
| L07-S05, L08-S03, L08-S06 | both | No replay. After Run the ruling is up with the board unchanged, so nothing shows the skip or rerun, the new vector counts, or the two leaders. `solve.js` of these three has no `replay` export. | `offset-resume-cause-06`, `vector-order-cause-04`, quorum 1 machine | confusing |
| L07-S05, L07-S06, L08-S03, L08-S06 | both | The wrong ruling is the same text as the right one. It never says what this answer caused (record 2 skipped; idle with M7 waiting; 9 MB in 8 MB; Dam t2 now before Pier t5; two leaders with 2 machines and 1 vote). | all played | confusing |
| L07-S05 | both | "Pay records 5" means record 5 is the pay record; it reads as five pay records. | `offset-resume-cause-06` (retry: "Pay records 16") | confusing |
| L07-S05 | both | Ask: "at most 2 saves". Board: "0 of 2" on each of two groups, so 4 places. By `judge`, 3 or 4 saves is just "Wrong" with the generic ruling (read from code, not played). | `offset-resume-cause-06` | confusing |
| L07-S05 | both | Board: "record", "member", "save", "skip". Ruling: "message", "consumer", "confirms", "lost", "at-most-once", "at-least-once", "committed offset". | all | confusing |
| L08-S06 | both | Board: "machines". Ruling: "node", "nodes", "members". The ruling says nothing about "fewest", so too many machines would get no reason (not played). | quorum | confusing |
| L08-S06 | phone | Retry jumps from "losing 1 machine" to "losing 1 rack and 4 more machines" with 7 racks (answer 13 and 7). Much harder than the case just failed. | retry case | confusing |
| L02-S08 | phone | "flood" and "burst" are not on the station's first step. Ask says "pass" and "get through"; the rule says "throttled"; the first step said "429". "4 at 0 s" names no unit. | `bucket-gate-cause-02` | small |
| L03-S02 | both | "whole cycles" is in the chip and the ruling. The station card (read from the station file) never says "cycle". | any | small |
| L03-S02 | both | One thing, three wordings: "weights totalling", "Weights add up to", "the sum of all weights". | any | small |
| L03-S03 | both | "Close in all at most 3" can be read as "close all". | any | small |
| L06-S04 | both | Sliders open at S2 1, S3 1 while the board says "S3 starts above S2". | shard-cause-03 | small |
| L06-S04 | both | For 13 and 27 the verdict names only "Query 3 to 20 asks S1 and S2"; S2 and S3 are also over their share ("4 of 3" in the replay). | shard-cause-03 | small |
| L05-S02 | both | "1 rows match". | index-cause-05 | small |
| L08-S03 | both | Board: "gauge", "counts". Ruling: "process", "position by position". The hint line says "part" for an event. | `vector-order-cause-04` | small |
| L08-S06 | both | "any 1 machine; they cannot vote" ("they" for one); "Racks none: machines fail one by one" uses a term the card never gave. | quorum | small |
| L07-S06 | both | "Prefetch limit" value has no unit on the board. | prefetch | small |

## Lead B: templates, board, replay drawing

9 confusing, 10 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L02-S04 | phone | The wrong replay ends with rows 54 and 56 both under "Left", so 56 looks skipped, which was the goal. Nothing shows it is only on the next page. Final frame read as screen text, not as a picture. | `page-next-cause-04` | confusing |
| L02-S04 | phone | After the replay the page 2 drawing is replaced by the tray, so the result is not on screen while reading the ruling. | `page-next-cause-04` | confusing |
| L05-S02 | phone | With four searches (two rows of chips) the replay drawing is cut at the bottom: no "App / Index / Table" labels and no "reads N" or "+N a write" badges. The total that made the answer wrong is never visible. With three searches it fits. | index-cause-05 | confusing |
| L06-S05 | both | Node D is linked only to App, never placed on the ring. At "D sits at 21" the drawing puts D apart from A and B, and the replay shows no key moving to D's spot. The drawing also changes layout at the ruling (phone: C jumps top right, ring arrows cross). | ring-cause-03 | confusing |
| L06-S06 | both | Tick and cross marks on the copies have no key; a crossed-out (down) copy also carries a tick. | quorum-cause-02, generated | confusing |
| L07-S06 | phone | Replay buffer: 12 slots squeezed so M1 to M5 draw over each other as "MMMMM". Once a message leaves, the buffer row scrolls out of view ("Oldest"/"Newest" cut in half) and only the "Left" boxes show, under the heading "Buffer". So the player sees what left, not what the buffer holds. | first case, limits 2 and 5 | confusing |
| L07-S06 | desktop | Heading "Buffer" sits directly over the "Left" boxes (M1, M2), so they read as the buffer. 12 slots are drawn whatever limit was chosen. | first case, limit 3 | confusing |
| L07-S06 | phone | The outcome line ("Overflow: 9 MB in room for 8 MB", "Idle: nothing to work, M7 still waits") goes away when the ruling comes. The slider returns and nothing visible says idle or overflow. | first case | confusing |
| L08-S03 | phone | The added link from Pier t2 to Mill t3 runs along the same segment and bend as the Dam t2 to Pier t3 link; it can be read as Dam t2 to Mill t3. | retry case (order Pier t1 and Mill t6) | confusing |
| L02-S04 | both | "Left" as a box title can be read as a direction or as "remaining". | any | small |
| L03-S02, L03-S03 | both | No total of the sliders is shown, and they go past the limit in the ask (weights 4 and 4 against "at most 4"; S03 sliders go up to each open count). | `weight-share-cause-01` | small |
| L03-S02, L03-S03 | both | The icon beside each slider name is a triangle in a hexagon. It looks like a play button; it is not one. | any | small |
| L06-S05 | phone | The "2 keys" badge sits on the name "Node A" (all nodes). Text reads "1 keys". | ring-cause-03 | small |
| L06-S04 | phone | Caption "Query 24 to 29 asks S2" while Shard 3 still has the heavy border and dot (seen once). | generated | small |
| L06-S06 | phone | Start and ruling: "Coordinator" is cut to "Coordinat". | quorum-cause-02 | small |
| L08-S03 | phone | After the ruling the event boxes shrink and the counts sit on the bottom edge. The named events are not marked on the board at any time. | `vector-order-cause-04` | small |
| L07-S05 | desktop | After the ruling the "Save after its work" group is cut through its cards by the card tray (same on a second run). The picked cards also show solid again in the tray. | `offset-resume-cause-06`, after 2 and 5 | small |
| L07-S05 | both | The strip has an unlabelled second row "1 2 3 ..." under record numbers 2 to 8. | `offset-resume-cause-06` | small |
| L07-S05 | phone | "Press to take it out." is for screen readers only; a sighted player gets no line on how cards are placed. | same | small |

## Lead A: shell, ruling sheet

2 confusing, 3 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L05-S02, L06-S04, L06-S05, L06-S06 | both | The verdict line ("Reads 437 of 480; write pages 2 of 2", "Query 3 to 20 asks S1", "A holds 4 of 4; 2 of 3 keys moved", "Waiting in all: 144 of 160 ms") is only in `.sm-play-live`, a 1x1 screen-reader region. A sighted player sees "Wrong" or "Right" and general rules, never the numbers this answer caused. | all four | confusing |
| L05-S02 | phone | Before Run the board scrolls (837 px in 726) with no shade or cue: cards cut in half above Run, "mail, +1 a write" out of view. | index-cause-05 | confusing |
| L02-S04, L02-S08 | phone | After the ruling the board is scrolled down: the ask is gone (S08) or cut through the middle of a line (S04: "row 56, which stays in the list." half shown). | `page-next-cause-04`, `bucket-gate-cause-02` | small |
| L03-S02, L03-S03 | phone | After the ruling the board is scrolled down: the ask is cut through a line (S02) or gone (S03). Same as `c-cause-play-L23.md`. | `weight-share-cause-01`, `least-conn-cause-07` | small |
| L07-S05, L07-S06, L08-S03, L08-S06 | phone | The ruling text shows three to five lines in a small scroll box. | all played | small |

## Not checked

- Real taps and drags, reduced motion, keyboard only, Safari, Firefox. Target sizes were judged by eye.
- First steps were passed with the test hook, not played.
- L02-S04: the last replay frame was read as screen text, not as a picture. L06: the replay captions were read in full only for the wrong answer of L06-S06.
- Seen once and not confirmed: L02-S04 at 1280x800, the page 2 box has no top edge in mid-replay.
- L07-S05: that 3 or 4 saves is judged wrong was read in the code, not played.
- Lines 9 and 10 (8 steps) follow when they are on `main`. L11-S02, L11-S03 and L12-S08 are being played now.
