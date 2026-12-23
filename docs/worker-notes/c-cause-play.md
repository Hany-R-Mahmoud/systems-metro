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

# Lines 9 and 10, and the ruling sentences

Played 2026-12-23 the same way on `main` 17e7798: the 8 cause steps of lines 9 and 10, where every cause step says what the answer caused.

**Result:** nothing blocks play, no wrong verdict was reported, and no console error was seen. The sentences were there, whole and true for every answer played.

## What matters most (all lead D)

1. **Finding 1 above is solved**, with three sentences that leave the reason out: L09-S03 ("one was needed by 24 s", but not that the service was back only from 20 s), L09-S04 ("it never opens", but not that the count started again), L06-S06 ("A read can miss a write", but not why).
2. **L10-S07:** the replay ends on the part that passed, the sentences have no unit, and the rules say "nodes" where the step says "machines".
3. **L09-S07:** the ruling cites the gold rule that names capacity and latency, which this step does not have. Gold rules do not change, so the step should cite another one.
4. **L09-S03 replay:** a clock time ("7 s") sits under "Backoff" and reads as a wait.
5. **No replay** in L09-S05 and L09-S07 either.

## Four earlier steps, wrong answer on the phone

| Station | Case | Answer | Outcome sentences (exact) | Whole on screen | True for this answer | Words and units of the task | Reason plain |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L02-S08 | `bucket-gate-cause-02` | size 4, refill 4 | "Bursts: 8 of 8 get through." "Flood: 16 get through, at most 10 allowed." | yes | yes | yes (the chip says "may pass", the sentence "allowed") | yes: the flood lets 16 through, the limit is 10 |
| L03-S03 | `least-conn-cause-07` | close 1 on C | "1 connection closed, at most 3 allowed." "Next request: Server A has 2 open, Server C has 3." | yes | yes | yes | yes: A still has fewer open than C (it does not say outright that A gets the request) |
| L06-S06 | `quorum-cause-02` | R 3, W 2 | "A read can miss a write." "Waiting: 104 ms in all, 160 ms allowed." | yes | yes | yes | partly: it names the failed condition, not why (R + W is 5, not more than the 5 copies). The R + W > N rule is further down the small scroll box |
| L07-S05 | `offset-resume-cause-06` | save before work: 2, 5 | "A crash during record 2 skips it." "Worst crash reruns 2 done records, at most 2 allowed." | yes | yes (record 5 would be skipped too; only the first is named) | yes | yes: record 2, saved before its work, is skipped, and the task says skip nothing |

## Can a new player tell (lines 9 and 10)

| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L09-S02 (`timeout-cut-cause`) | yes: ten call times, calls that may be cut, threads, one call every 20 ms | yes | yes: one slider, Run |
| L09-S03 (`backoff-times-cause`) | mostly: the board never says the wait doubles (the card does) | yes | yes: two sliders, Run |
| L09-S04 (`breaker-state-cause`) | yes: reset window and both failure lists ("blip" is not introduced) | yes | yes: one slider, Run |
| L09-S05 step 3 (`pool-size-cause`) | yes | yes | yes: two sliders with -/+, Run |
| L09-S07 step 2 (`availability-cause`) | yes (the stages have no names, only numbers) | yes | yes: one slider with -/+ per stage, Run; the third one is cut at Run |
| L10-S03 step 3 (`error-budget-cause`) | yes | yes | yes: up/down per digit, Run; the range (98.00 to 99.99) is not shown |
| L10-S05 | yes (outage, deadline, what fires, 12 readings) | yes; "after the first" takes two reads | yes: two sliders and Run |
| L10-S07 | yes | mostly: "Autoscaler may want at most 26 machines" does not say when, and "may want" reads two ways | yes: one slider and Run |

## Lead D, lines 9 and 10

7 confusing, 21 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S03 | both | Wrong ruling: "No good try: the last one is at 19 s, one was needed by 24 s." It does not say the service was back only from 20 s, which is the reason. 19 s is before 24 s, so it reads as in time. On the phone the "Service back" chip is scrolled away at the ruling. | `backoff-times-cause-03`, 6 and 1 | confusing |
| L09-S03 | both | Replay puts the clock time on the "Backoff" box: "7 s" under "Backoff" at try 4. It reads as a 7 s wait; the wait was 4 s. | `backoff-times-cause-03` | confusing |
| L09-S04 | both | Wrong ruling: "Outage: it never opens, asked to open by failure 5." No reason: the count reset at 120 s, and its highest was 5 of 6. The reset is only in the general rule below (on the phone, out of view until scrolled), and no replay caption names it. | `breaker-state-cause-07`, limit 6 | confusing |
| L09-S07 | both | A rule in the ruling: "A build passes only if capacity, latency, availability and budget all hold", sourced "Systems Metro, the Build Under Load model". This step has no capacity and no latency. The station card says "A design passes only if it meets the target within budget." | `availability-cause-04` and retry | confusing |
| L10-S07 | both | Each replay frame drops the earlier badges, and the last frame is "Autoscaler wants 14, at most 26 allowed", which is the part that passed. The reason it was wrong ("Jump to 1200: they serve up to 900") is only the middle frame. | `scale-cause-03`, target 90 | confusing |
| L10-S07 | both | No unit: "serve up to 900; the jump brings 1200", "they serve up to 900". The board says "requests/s". | all | confusing |
| L10-S07 | both | Rules in the ruling say "Nodes", "one node's capacity", "database nodes" and "current copies"; the step says "machines" and has no database. | all | confusing |
| L09-S02 | both | The last replay frame drops the "cut N" badge and shows only "N waiting" and "hung", so for a short timeout the fault is gone from the drawing. | `timeout-cut-cause-05`, 350 ms (phone) | small |
| L09-S02 | both | Replay: "Hung: 18 calls wait at once, 30 threads". Ruling: "30 threads to spare". The replay line does not say 30 is the most allowed. | `timeout-cut-cause-05` | small |
| L09-S02 | both | Board: "Reply at the limit still counts". Ruling: "a reply arriving exactly at the limit is accepted". | any | small |
| L09-S03 | both | The box is "Server"; facts and captions say "the service". | any | small |
| L09-S03 | both | Ask and replay: "get through", "gets through". Facts and ruling: "a good try", "No good try". | any | small |
| L09-S03 | both | No line on the board says each wait doubles; the player needs it to set "First wait". | any | small |
| L09-S04 | both | "Outage: it opens on failure 5, asked by failure 5." "asked by failure 5" can be read two ways. | `breaker-state-cause-07`, limit 5 (also retry case, limit 4) | small |
| L09-S04 | both | Ruling says "trips", "interval", "tallies"; board says "Opens", "resets", "count". "trips" and "interval" are not explained on the station. | any | small |
| L09-S04 | both | "blip" is not in the card or the first step. | any | small |
| L09-S07 | both | Board: "stage", "copies", "price". Rules in the ruling: "parts", "count", "unit cost", "build". | any | small |
| L09-S05 | both | "big enough for its load": the ask says "normal load" and the facts give a slow load too. Pay 12 is not big enough for the slow one, so "its load" can be read two ways. | `pool-size-cause-03`, Pay 12 and Search 0 | small |
| L09-S05 | both | "12 slots used": "used" can be read as busy. These are slots given to the pools. | any | small |
| L09-S05 | both | Fact "A pool needs busy slots +0% spare, round up": "+0% spare" reads oddly. | `pool-size-cause-03` | small |
| L09-S05, L09-S07 | both | No replay (no `replay` export). The ruling comes at once; nothing shows calls refused or a stage down. The outcome sentences now carry the result. | all played | small |
| L10-S03 | both | Task and board: "requests", "failures", "%". Ruling rules: "events", "bad ones", "percent", and "lower bound", which the card never uses. "40,000" has a comma; the task's "2500000" has none. | `error-cause-07` | small |
| L10-S03 | both | The budget in requests ("up to 11000 requests may fail") is only in the replay. The wrong ruling says B is "met" but not that the budget is 11000, used exactly. | `error-cause-07`, 99.56 | small |
| L10-S07 | both | Slider unit is "req/s", the facts say "requests/s". | all | small |
| L10-S07 | both | "Autoscaler may want / at most 26 machines" (see the table above). | `scale-cause-03` | small |
| L10-S07 | both | "they serve up to 600": the caption names nothing for "they". | retry case | small |
| L10-S05 | both | "Alert fires when bad for the whole wait after the first": "the first" has no noun. | all | small |
| L10-S05 | both | Ask and fact say "Page by"; the ruling says "asked by 9:11". | all | small |

## Lead B, lines 9 and 10

0 confusing, 9 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S03 | phone | The drawing is a row at the start, turns into a column during the replay, and is a row again at the ruling. | `backoff-times-cause-03` | small |
| L10-S03 | both | The up arrow over the first digit (already 9) is enabled; one press turns 98.00 into 99.99, changing all four digits. | `error-cause-07` | small |
| L10-S03 | phone | Each replay line stays about 0.8 s (2.5 s in all, measured on a right answer). The last one, outage B, the deciding line, is replaced by the ruling after 0.8 s. The ruling repeats it. | retry case (640 and 2480) | small |
| L10-S03 | phone | The drawing turns from a row into a column for the replay and back for the ruling, and the badges are gone at the ruling. | `error-cause-07` | small |
| L09-S07 | both | The icon in each stage box and beside each slider looks like a play button (as in L03). | any | small |
| L09-S05 | desktop | No drawing: the controls fill the left half and the right half is empty until the ruling. | `pool-size-cause-03` | small |
| L10-S07 | phone | In the replay the badges sit on the node names: "800/s" on "Users", "9 running" on "App", "target 90" and "wants 19" on "Autoscaler". | `scale-cause-03`, retry case | small |
| L10-S05 | phone | The replay redraws the four nodes in other places (On call moves to top right, App to bottom left), then back at the ruling. The arrowhead into "On call" is under the "pages 0" badge. | `alert-cause-05` | small |
| L10-S05 | phone | The replay runs about 0.3 s a check, so each false page (9:04, 9:05) flashes by unless Step is used. | `alert-cause-05` | small |

## Lead A, lines 9 and 10

0 confusing, 6 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S02, L09-S03, L09-S04 | phone | At the ruling the board is scrolled down: the ask and most or all of the facts are gone. | all played | small |
| L09-S04 | both | 14 or 15 replay frames run in about 4.5 s, 0.2 to 0.4 s each; captions like "Blip 9 s: count 2 of 6" are too fast to read without "Step". | `breaker-state-cause-07` | small |
| L09-S07 | phone | Before Run the board scrolls 15 px with no shade or cue: the third slider's -/+ buttons are cut at the Run bar. | `availability-cause-04` | small |
| L09-S05, L09-S07, L10-S03 | phone | After the ruling the board is scrolled down (the ask is gone) and the ruling text is a small scroll box showing about three lines, the next one cut. Same as earlier parts. | all played | small |
| L10-S05 | phone | Before Run the board is 8 px too tall: the Wait "-" and "+" are cut at the bottom above Run. | `alert-cause-05` | small |
| L10-S05 | phone | After the ruling the board is scrolled down: the ask and the readings are gone while the ruling says "first at 9:04". Same kind as earlier parts. | `alert-cause-05` | small |

## Not checked (lines 9 and 10)

Real taps and drags, keyboard only, reduced motion, Safari, Firefox, and the first steps (passed with the test hook). Other wrong answers than the tempting one.

# Lines 11 and 12 (lead C)

L11-S02, L11-S03 and L12-S08 played the same way, wrong and right at both sizes: `docs/worker-notes/c-cause-play-L1112.md`. Nothing blocks play. 11 points, 3 of them confusing: 6 fixed, among them all 3 confusing ones, 2 better, 3 left. For lead B, small: the card diagram of L11-S03 shows no link names at 1280x800, and not "issues token" at 390x844.

# New replay drawings on a phone

Seen 2026-12-23 at 390x844 on `main` 9a8d86c, a wrong and a right answer each. Details per station: `c-look-R1.md`, `c-look-R2.md`, `c-look-R3.md`. The four reworded rules of lines 11 and 12: `c-look-rules.md`, all fine.

**Result:** nothing blocks play. In all six the drawing, the controls and Run can be reached, and nothing is cut or covered.

| Station | Wrong answer: shows the reason | Right answer: shows the reason |
| --- | --- | --- |
| L02-S08 | yes | yes |
| L03-S02 | yes | yes |
| L03-S03 | yes, but see fault 1 | yes, but see fault 1 |
| L07-S05 | yes | partly: not why pay message 16 is safe |
| L08-S06 | yes, but see fault 2 | yes; not why fewer nodes would fail |
| L09-S05 | yes | yes |

New and confusing:

1. Lead D, L03-S03 (`least-conn-cause-seed-234456976`): the caption says "Request 2 goes to Server A: 1 open" while the badge under A says "2 open". One counts before the request, the other after.
2. Lead D, L08-S06 (`quorum-size-cause-01`, 2 nodes and 1 vote): the last frame ticks "Still up" though 2 nodes are too few, and the ruling says nothing about the count.
3. Lead B, every replay: a frame lasts 0.28 to 0.8 s by the code (`src/play/replay.js`), the last one about a second, and then it cannot be seen again. Step helps only for the frames before the last.

Lead D's earlier confusing points in these stations and in L02-S04, L06-S04, L06-S06 and L08-S03: all fixed, except these, which are better:

- L02-S04: the ruling does not say where row 56 ended up.
- L07-S05: each group still says "0 of 2" (the board now adds "2 in all, both groups"); the rules still say "confirms" and "job".
- L08-S06: one rule in the ruling still says "members".

Not checked: real taps, keyboard, reduced motion, 1280x800, Safari, Firefox; L08-S06 with racks; a few frames were read as text, not as pictures.
