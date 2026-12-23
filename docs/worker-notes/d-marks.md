# Marks in cause replays: none contradicts its verdict

## What draws a mark
- `board.marks`: tick, cross, dashed ring. 11 families.
- `board.off`: a cross on a node. `board.load` over 1: a "!". quorum-pick has only the first, shard-place only the second.
- Shelf frames (`holds`, `leaves`), badges and notes draw no tick or cross. The "×" in index-pages notes is a times sign.
- page-next only uses `marks` as a variable name.

## Table
All checked by code, none by reading: `checkReplay`, `MARK_GOALS` and `EVENTS` in `tests/d/check.mjs`, every mark in every frame.
Cases and answers are the written ones (all possible answers). Each family also ran on 200 seeds per level (400 seeds, accepted, tempting and extreme answers).

| Family (`-cause`) | Marks | What each claims (goal in the test) | Cases / answers / seed answers | Result |
|---|---|---|---|---|
| alert-timer | no | | 8 / 1528 / 4650 | ok |
| availability | yes | stage-N: the design reaches the target within budget; off: that stage has no copy | 7 / 520 / 2168 | ok |
| backoff-times | yes | server: within the try limit and in time | 7 / 704 / 3660 | ok |
| breaker-state | yes | breaker: closed in the blip and open in time | 7 / 111 / 2050 | ok |
| bucket-gate | no | | 6 / 530 / 2230 | ok |
| crack-cost (lead C) | yes | app: login fast enough; thief: thief slow enough | 7 / 773 / 4376 | ok |
| error-budget | no | | 8 / 1767 / 10569 | ok |
| evict-compare | no | | 6 / 220 / 2716 | ok |
| index-pages | no | | 6 / 103 / 2049 | ok |
| least-conn | no | | 7 / 1721 / 2152 | ok |
| lru-evict | no | | 9 / 284 / 3120 | ok |
| offset-resume | yes | offsets: the whole answer is right; off consumer: the one crash | 7 / 4056 / 5118 | ok |
| page-next | no | | 8 / 284 / 3395 | ok |
| pool-size | yes | pay, search: that pool holds its normal load, no marks when over the total; "!": more calls wanted than slots | 7 / 2877 / 5813 | fixed |
| prefetch-window | no | | 6 / 105 / 2095 | ok |
| quorum-pick | yes | off: exactly the case's number of copies are down, and they take no part in the write or read | 6 / 182 / 2258 | ok |
| quorum-size | yes | a: leader after the loss; b: one leader per term; up: fewest nodes; off gone: nodes lost | 7 / 1610 / 2000 | ok |
| revoke-window (lead C) | yes | issuer: renewals within limit; api: blocked user out in time | 7 / 918 / 4537 | ok |
| ring-place | no | | 6 / 664 / 4476 | ok |
| scale-count | no | | 8 / 253 / 2740 | ok |
| shard-place | yes | "!": the shard ends over its share | 6 / 9216 / 5806 | ok |
| stampede-guard | no | | 6 / 654 / 3920 | ok |
| timeout-cut | yes | caller: few enough healthy calls cut; server: few enough waiting | 8 / 2496 / 6138 | ok |
| ttl-fresh | no | | 6 / 455 / 4512 | ok |
| vector-order | yes | the two ordered events: linked; the third: concurrent with both; a refused message: not allowed | 6 / 472 / 2114 | fixed |
| warm-or-cold (lead C) | yes | platform: cold starts within limit; copies: cost within budget | 8 / 132 / 2196 | ok |
| weight-share | no | | 7 / 4116 / 2050 | ok |

Goals are `judge` fields, except vector-order (the test walks the events and messages itself) and the off and "!" events (worked out from the case and the answer).

## Contradiction found and fixed
vector-order: the third event got a tick after it was held against only the first of the two others, then a cross.
Example: vector-order-cause-01, answer `[["dam-t4","pier-t5"]]`, frame 5, mark `mill-t2`.
It now gets a tick only after both comparisons; a cross still shows as soon as it is linked. `judge` is unchanged.
The new test fails on the old file (`.logs/vector-order-old.js`).

## Broken copies (`.logs/flip-marks.mjs`)
One mark flipped, or one off or "!" drawn wrongly, per frame and node, for all 13 families with marks: all caught but one.
Not caught: pool-size frame 4 drawn full for Pay. On the written cases the slow day really does fill Pay, so that copy says nothing false.
For pool-size the test checks only that a drawn "!" is true, not that none is missing.

## Second contradiction, fixed by the lead
pool-size crossed both pools when the slots went over the total, even a pool the ruling calls big enough.
Now a mark says only whether that pool holds its normal load; over the total no pool is marked and the last note gives the reason, as in "18 slots given, only 16 to share".

## Words
K623 says "copies", as the partition-answer board and the L06-S07 card do. The source summary in `L06.json` still says "members".

## Checks
- `check.mjs` with all 27 cause families: 0 failures.
- `check.mjs --line L06`: 0 failures.
- `check-view.mjs` on vector-order-cause: no problems.
- `.logs/replay-seeds.mjs` (200 seeds per level): 0 faults.
- Full `check.mjs` not run. `systems-metro/game/content` copies not rebuilt.
