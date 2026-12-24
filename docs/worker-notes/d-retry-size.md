# How much a retry can grow (lead D, 2026-12-24)

All 149 call steps, 300 player seeds each, first try and retry picked by the game's own `pickCase` and `hashSeed`. Size: the entries on the screen (facts, strips, items, rows) and in the right answer. "x2.57, 34%": the worst retry is 2.57 times its first try, and 34% of the pairs are over 1.5.

Fixed in the family, because the station names the first case: `lru-evict` (L04-S05), `write-outcome` (L04-S03), `evict-compare` (L04-S06). `commit-path` (L06-S02) also names it; its retry shows no more than the first try.

Before the engine change, 29 steps were left. None names a first case: the first try is drawn from the written cases, short or long, so a narrower generator does not help. A retry there is not longer by design; it can just as well be shorter.
- Lead D, 20: `cache-aside` L04-S02 (x2.57, 34%), `loss-stall` L01-S06 (x2.3, 21%), `load-cascade` L03-S01 (x2.27, 20%), `backoff-times` L09-S03 (x2.14, 16%), `tcp-exchange` L01-S03 (x2, 10%), `shed-reject` L09-S08 (x2, 9%), `failover-order` L09-S06 (x1.88, 8%), `timeout-cut` L09-S02 (x1.82, 4%), `pool-size` L09-S05 (x1.8, 21%), `least-conn` L03-S03 (x1.79, 12%), `queue-outage` L07-S01 (x1.78, 4%), `join-rows` L05-S05 (x1.73, 4%), `outbox-order` L07-S08 (x1.71, 6%), `good-events` L10-S03 (x1.67, 1%), `saga-walk` L08-S09 (x1.64, 3%), `availability` L09-S07 (x1.6, 12%), `commit-paths` L08-S08 (x1.59, 5%), `weight-share` L03-S02 (x1.57, 10%), `webhook-retry` L02-S09 (x1.55, 2%), `failover-path` L09-S06 (x1.53, 1%).
- Lead C, 9: `grant-trim` L11-S09 (x2.5, 18%), `role-grants` L11-S01 (x2, 5%), `hash-match` L11-S02 (x2, 17%), `replay-state` L12-S07 (x1.92, 9%), `secret-reach` L11-S09 (x1.8, 11%), `store-links` L12-S02 (x1.68, 14%), `release-unit` L12-S01 (x1.65, 5%), `csrf-lands` L11-S08 (x1.64, 1%), `access-verdict` L11-S01 (x1.55, 9%).
- Also lead C, just at the limit: `key-reach` L11-S07 goes from 4 files to as many as 8 (x1.5).

## The engine change (contract amendment 9)
On a retry, `pickCase` draws up to 12 cases, leaves out the ones the player already had in this sitting, and keeps the one nearest in size to the first try. Same measure, same seeds: 29 steps over 1.5 become 0. On a replayed station (harder level, its own first try) 7 become 0. In 300 pairs per step, no retry shows the same case as the first try.
- Size, the same for every family: the entries of every list in the bound view, lists inside lists included, plus the entries of the right answer.
- The 14 rush-hour steps (`build`) keep the plain pick: they have no answer to count, and every case shows the same parts.
- The earlier tries are dealt again from their seeds, so a restored game gives the same retry.
- Cost, processor time: worst 30 ms for a first retry and 64 ms for a sixth, measured on the three slowest families.
- Test: `tests/d/retry.test.mjs`.
