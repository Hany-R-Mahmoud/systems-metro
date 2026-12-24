# a-rules: rule check

Revision checked: `main` `73ee29e` (the export in the scratchpad `a-rules/build`). Specs read from the `a-shell` worktree; `data/`, `docs/contract-amendments.md`, `systems-metro/design` and `content/knowledge` show no difference from `73ee29e`.
Scripts: scratchpad `a-rules/work/` (`k.mjs`, `p4.mjs`, `all.mjs`, `build.mjs`, `reach.mjs`).
Not checked: the browser screens, the Python oracles, the cause-step judges beyond point 6, the source pages (no web).

**Result: rules pass.** Every hand answer in points 1 and 4 was accepted and every misconception answer refused. Open items are under points 2, 5 and 6.

## 1. K1 to K12

Hand answers were written into `k.mjs` before the run. "Same" means the build's solver gave my answer and its judge accepted it; every listed misconception was refused.

| Rule | Case (own) | My answer | Build | Result |
|---|---|---|---|---|
| K1 | cache-aside, cached, read | read cache, return; cached | same | pass |
| K1 | uncached, read, read | miss (4 steps), then hit (2) | same | pass |
| K2 | uncached read | read cache, read store, add, return | same | pass |
| K2 | cached, update, read | store, drop; then miss | same | pass |
| K3 | cached item updated | write store, drop; not cached | same | pass |
| K3 | uncached item updated | write store, drop; not cached | same | pass |
| K4 | write-through, uncached, update | write store + write cache; cached | same | pass |
| K4 | update then read, cache written first | accepted; read is a hit | same | pass |
| K5 | lifetime 300, age 45 | fresh (cache) | same | pass |
| K5 | 45 / 45 (boundary) | stale (origin) | same | pass |
| K5 | 45 / 44 | fresh | same | pass |
| K6 | room 3, ABCD | A leaves | same | pass |
| K6 | room 3, ABCADB (read counts) | B, C leave; FIFO would say A | same | pass |
| K6 | room 2, ABAB (never full with a new key) | nothing leaves | same | pass |
| K7 | 0.999 then 0.98 | 0.97902, meets 0.97 | same | pass |
| K7 | 0.9 x 0.9, target 0.81 | 0.81, met at equality | same | pass |
| K8 | 2 copies of 0.99 | 0.9999 | same | pass |
| K8 | 3 copies of 0.9, target 0.999 | 0.999, met | same | pass |
| K7+K8 | 2 x 0.95 then 0.99, target 0.99 | 0.987525, not met | same | pass |
| K9 | 2001 req/s, hit 0.8; and no cache | db load 400.2; 2001. 1 app server refused | same | pass |
| K10 | 2001/500, 400.2/400 | 5 app, 2 db; 4 app or 1 db refused | same | pass |
| K10 | 2000/500, 400/400 (exact fit) | 4 app, 1 db | same | pass |
| K11 | app 20, cache 2, db 50, hit 0.8 | 31.6 ms (70 without cache); target 31.6 passes, 25 refused | same | pass |
| K12 | 5 x 40 + 2 x 150 + 60 | 560; budget 560 passes, 559 refused | same | pass |

Also: the 5 app + 2 db system has availability 0.999899999999, so a 0.9999 target is refused. Correct.

## 2. Reworded K2, K3, K4, K6

The player does read them: `content/index.json` points K2, K3, K4 and K6 at `knowledge/L04.json`.

| Rule | Same meaning | Still true | Note |
|---|---|---|---|
| K2 | yes, with one loss | yes | "read the cache" is no longer a stated step; only "no copy is cached" implies it, and the order screen asks for that step. Suggest in `content/knowledge/L04.json`: "Cache-aside miss: the application looks in the cache, finds no copy, asks the data store and saves the result in the cache before replying." Run the originality check on it |
| K3 | yes | as much as before | see point 5 on "The next read is a miss" |
| K4 | yes | as much as before | see point 5 on "The next read is a hit" |
| K6 | yes | yes | simplification still said |

## 3. One deciding rule changed, same seed and answer

| Family | Seed and case | Change | Original | Changed |
|---|---|---|---|---|
| lru-evict | 4: room 2, B A B C; answer "A leaves" | first in, first out | evicted A, correct | evicted B, wrong |
| ttl-fresh | 3: lifetime 1800, age 1800; answer "origin" | `>` to `>=` | stale, correct | fresh, wrong |

## 4. Two families per line

Hand answers were written into `p4.mjs` before the run and before reading these solvers. All accepted; all listed misconceptions refused.

| Line | Family | Case | My answer | Build | Result |
|---|---|---|---|---|---|
| L01 | loss-stall | HTTP/2, packet 2 of 5 lost; file wholly before gap; HTTP/3 | all 4 files; app, style; app | same | pass |
| L01 | transport-pick | file, sensor, 60-way voice | tcp, udp, udp | same | pass |
| L02 | status-class | dealt seed 41 | 4xx, 5xx, 2xx, 3xx, 4xx, 2xx | same | pass |
| L02 | repeat-effect | POST x2, PUT 9 x3, PATCH +3 x2 | notes 4, stock 15 | same | pass |
| L03 | rr-turns | next is B, uneven times | B C A B C | same | pass |
| L03 | weight-share | weights 3, 1, 0 over 12 | 9, 3, 0 | same | pass |
| L04 | evict-compare | ABBCAAD; ABCD (LFU tie) | B, C, A; A, A, A | same | pass |
| L04 | stampede-guard | no guard (caller at 200 ms); lock with timeout; serve old | 4/4/0; 2/4/0; 1/0/4 (reads/waits/old) | same | pass |
| L05 | anomaly-level | dealt seed 41 | rr rr rc se se se | same | pass |
| L05 | join-rows | 4 orders, 2 customers without; no orders | 4/6; 0/2 | same | pass |
| L06 | quorum-pick | writes busy, one copy down; write limit caps W | R4 W2; R2 W4 | same | pass |
| L06 | ring-place | node leaves (wrap); node joins | a c c a; a b c d | same | pass |
| L07 | queue-spike | no limit; limit 4 | 7/2; 4/4/9 lost | same | pass |
| L07 | group-share | 10 partitions; 4, 12-1, 3-1 consumers | 3/0, 1/1, 5/0 | same | pass |
| L08 | lamport-stamp | message ahead, then receiver ahead | 8 3 9 10 11 11 12 21 | same | pass |
| L08 | quorum-size | 6 and 4 nodes, 1 stopped | 4/1; 3/0 | same | pass |
| L09 | backoff-times | base 3 cap 10; full jitter 50,25,100,0 | 3 9 19 29; 2 4 14 14 | same | pass |
| L09 | breaker-state | window reset, reopen, half-open at exactly 29 s | c c c c o o h o h c | same | pass |
| L10 | percentile-read | 10 values with one slow; 7 values | 50/90/150; 400/700/400 | same | pass |
| L10 | error-budget | at budget; one over; daily 99.9% | 200/0 met; 200/0 missed; 150/110 | same | pass |
| L11 | access-verdict | expired admin, no login, wrong role | 403, 401, 401, ok | same | pass |
| L11 | crack-cost | own salts; one salt | 60 thousand, 10 min; 12, 2 | same | pass |
| L12 | wait-time | waited call down; receiver down | 180 ms, fails; 180 ms, works | same | pass |
| L12 | function-bill | 1024 MB; 256 MB | 3000, 61.20; 750, 16.20 | same | pass |
| L13 | rush-fleet | 1100 req/s; 1200 req/s exact after loss | 2 large + 1 small; 5 small | accepted | pass |
| L13 | rush-limiter | batch 10; batch 11 (overshoot exactly 60) | 6 servers, 1 node, 10 and 11 | accepted | pass |

Small finding, L11: `content/families/crack-cost/family.json` and `cases.json` list K1107 (repeating the hash), but no case has a repeat count, so K1107 decides nothing there and the ruling can show a rule that played no part. Fix: drop K1107 from that family, or add a repeat count to some cases (and to its oracle).

## 5. `boundary` of K1 to K12

K1, K2, K5: exact is right. K6, K8: simplified, note true.

| Rule | Fault | Suggested fix |
|---|---|---|
| K3 (`content/knowledge/L04.json`, `gold.json`) | marked exact, but "The next read is a miss" can be false when a slow reader refills the old value after the delete, which the game itself teaches in K412 | mark simplified and say "with no other read running at the same time" |
| K4 (same files) | marked exact, but "The next read is a hit" is false if the item was evicted, expired or the cache node was lost in between | mark simplified and say "while the cache still holds it" |
| K7 (`content/knowledge/gold.json`) | marked exact, but multiplying holds only for independent failures, which K8 does say | mark simplified and say "that fail independently" |
| K11 (`gold.json`) | marked simplified, but does not say what is left out: a miss is not charged the cache lookup, although K2 reads the cache first | add "(this model does not charge a miss the cache lookup)" |
| K9 to K12 (`gold.json`) | contract 3.1 asks a simplified rule to say its simplification in the statement; these only carry the screen label "Simplified model" | name it in the statement |

These are package rules: `gold.json` must stay byte-equal to `data/knowledge-rules.json`, and amendment 10 lets an override change `statement` only. Changing a `boundary` needs a new amendment or a package correction. No answer key changes.

## 6. All 190 families, seeds 1 to 20 (3800 cases)

- Every seed deals a case and every right answer is accepted.
- No untouched build screen passes (14 build families), and every dial family's right answer (20 seeds and written cases) can be set on its dials.
- **Exception to "an empty answer is not accepted":** 33 dealt cases in 8 `mark` families have "nothing" as the right answer: alert-timer (4), capacity-fit (4), csrf-lands (9), hash-match (6), load-cascade (3), offset-resume (3), role-grants (2), shed-reject (2). `systems-metro/game/src/play/mark/index.js` never calls `frame.setReady`, so Run is ready at once and a player who touches nothing is marked correct (read from the code; not tried in a browser). Written cases with the same property: timer-04-tempting, timer-07, cap-03-boundary, cl-strict, cl-lax-safe-get, cl-none-token, gt-already-tight, hash-02-boundary-own-salts, hash-05-salt-only, load-cascade-02, load-cascade-04, lru-10, offset-resume-02, roles-02-boundary-none, sr-no-secret, shed-reject-02, shed-reject-06. The rule is applied correctly; the screen cannot tell "none" from "not answered". Suggested fix, in that one template: Run stays not ready until something is picked, plus an explicit "Nothing" choice.
- A bare `{}` sent to rush-complete, rush-limiter, rush-shards or rush-zones throws "division by zero" in `src/sim/model.js`. The screen cannot send it (those dials start at 1), so no fix is needed.
