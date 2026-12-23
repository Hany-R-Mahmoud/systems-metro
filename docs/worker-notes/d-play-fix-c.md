# Line 9 cause steps: replays for pool-size-cause and availability-cause

Done:

- `pool-size-cause`: `replay` in `solve.js`; the view has a small diagram (Calls, Pay pool, Search pool) and `replay`. Frames: the pools set, Pay at normal load, Search at normal load, Pay turns slow, Pay's pool refuses, Search keeps its own slots, the ruling.
- `availability-cause`: `replay` in `solve.js`; the view has `replay`. Frames: each stage's availability with its copies, the product (copies fail independently), target, cost and ruling.
- Wording: the pool ask now names the Pay and Search pools ("kind" was not on the card); call times say calls/s; the spare fact reads "its busy slots, round up" when spare is 0. The availability ask and notes use "target" and "budget" as the card does.
- No answer key, accepted set or oracle changed.

Open:

- The station card L09-S07 says "part" where both availability boards say "stage". Left as is: the gold call family uses "stage" and the card is outside this task.

Scratch check: `.logs/l09-cause-sweep.mjs` (written cases and 200 seeds at both levels).
