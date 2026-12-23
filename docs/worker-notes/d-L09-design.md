# Line 9, Reliability Line: family designs

Rules are in `content/knowledge/L09.json` (K901 to K927), plus gold K7, K8, K12. L09-S09 belongs to lead C.

| Station | Call families (step order) | Templates | Cause family (written later) |
|---|---|---|---|
| S01 | `fail-sight` | sort | none |
| S02 | `timeout-cut` | mark | `timeout-cut-cause` (dial) |
| S03 | `backoff-times`, `retry-call` | dial, sort | `backoff-times-cause` (dial) |
| S04 | `breaker-state` | mark | `breaker-state-cause` (dial) |
| S05 | `pool-admit`, `pool-size` | sort, dial | `pool-size-cause` (dial) |
| S06 | `failover-path`, `failover-order` | trace, order | none (journey) |
| S07 | `availability` (gold) | dial | `availability-cause` (dial) |
| S08 | `shed-reject`, `still-worth` | mark, sort | none |

Suggested split: writer 1 takes S01 to S04, writer 2 takes S05, S06 and S08. The gold `availability` family is used as it is (plan section 4). Station files list call families only; add each cause step (`required: true`, after the call steps) when its family is written.

Common points:
- An `ask` says what to do on the board and never states the deciding rule. A case `note` says what is tested, never the answer.
- Put the plainest case first in `cases.json`; the first case is never the boundary.
- Node, tile and item ids are letters, digits and hyphens, as on the station card. Labels: items and tiles at most 18 characters.
- Every game simplification that a board needs is on the card or on the board. Keep it that way.
- "Level 1" says what `generate(seed, tag, 1)` tightens.

## Where each rule comes from

| Rule | Source, section | Pointer |
|---|---|---|
| K901 | aws-distributed-challenges, Handling failure modes in hard real-time distributed systems | refused connection: server surely never got it |
| K902 | same | no reply: timeout means result unknown |
| K903 | same | success, error or incomprehensible reply |
| K904 | aws-timeouts-retries, Timeouts | longest wait for a request; network latency counted in |
| K905 | same | pick a false-timeout rate, read that percentile |
| K906 | same | waiting holds memory, threads, connections |
| K907 | aws-sdk-retry, Backoff formula | base × 2^retry, capped (retry starts at 0) |
| K908 | same | random(0,1) × capped value |
| K909 | rfc9110-idempotent, 9.2.2 | PUT, DELETE, safe methods repeatable; non-idempotent not |
| K910 | sre-cascading-failures, Retries | limit per request; no retry of malformed or overloaded |
| K911 | azure-circuit-breaker, Solution | closed-state failure counter resets periodically |
| K912 | same | threshold within a period opens; timer starts |
| K913 | same | open fails at once; timer expiry gives half-open |
| K914 | same | consecutive successes close; any failure reopens |
| K915 | hystrix-configuration, ThreadPool Properties | peak rate × latency plus breathing room |
| K916 | hystrix-how-it-works, 5. Is the Thread Pool/Queue/Semaphore Full? | full: not run, fallback |
| K917 | azure-bulkhead, Solution | a pool per dependency; others unaffected |
| K918 | same, When to use this pattern | less efficient use of resources |
| K919 | route53-failover, Active-passive failover | healthy primaries only; secondaries when all primaries unhealthy |
| K920 | same | choice rests on health check results; the delay is our reading |
| K921 | postgresql-failover, 26.3. Failover | standby begins failover; single server until a new standby exists |
| K922 | pacemaker-fencing, 8.2 | split brain; fence before starting elsewhere |
| K923 | aws-wa-availability, hard dependencies | product stated for independent systems |
| K924, K926 | sre-cascading-failures, Load Shedding and Graceful Degradation | drop some traffic; cheaper, lower-quality answers |
| K925 | sre-handling-overload, Criticality | lower criticality rejected first (stated strictly for quota) |
| K927 | sre-cascading-failures, Latency and Deadlines (Missing deadlines) | no credit after the client gave up |

## S01

### `fail-sight` (sort; K901, K902, K903)
- Decide: what the caller knows once it stops waiting.
- Ask: "Put each call under what the caller knows once it stops waiting."
- Case: `wait` (seconds), `calls` `[{id, label, refused, after, reply}]` (6 to 8). `after` = seconds until a reply arrives, or null; `reply` = `ok`, `error`, `garbled` or null.
- Method: `refused` → `never`; else `after` null or `after > wait` → `unknown`; else `ok` → `done`, `error` → `failed`, `garbled` → `unknown`. Never generate `after == wait`.
- View: fact "Caller waits" "{wait} s"; items = labels; bins `never` "Server never got it", `failed` "Server says: failed", `done` "Server says: done", `unknown` "Can't tell".
- Pool: "Port closed", "No network route" (refused); "Request lost", "Server hangs", "Dies mid-work", "Saved, then dies", "Reply lost" (no reply); "OK after {n} s", "Error after {n} s", "Garbled after {n} s".
- Example: wait 5. Port closed → never; Request lost → unknown; OK after 2 s → done; Error after 1 s → failed; Saved, then dies → unknown; OK after 9 s → unknown; Garbled after 3 s → unknown.
- Seed varies: wait, which items, the reply times. Every case has all four bins non-empty.
- Boundary: "Request lost": the server never got it, yet the caller can't tell. Beside it, "Port closed".
- Tempting mistake: putting "Request lost" under never, or a late OK under done.
- Level 1: every case has a late reply, a lost request and a crash after saving.

## S02

### `timeout-cut` (mark; K904)
- Decide: which calls the caller gives up on.
- Ask: "Tap every call the caller gives up on."
- Case: `timeout` (ms), `network` (ms added to every call), `calls` `[{id, server}]` (6 to 9, server work time in ms).
- Method: cut if `server + network > timeout`.
- View: facts "Timeout" "{timeout} ms", "Network adds" "{network} ms"; items `1 · 120 ms` (server time).
- Example: timeout 500, network 40; server times 100, 300, 460, 480, 900, 2400 → waits 140, 340, 500, 520, 940, 2440 → cut: the calls of 480, 900, 2400.
- Seed varies: timeout, network, times. Times are multiples of 10.
- Boundary: a wait exactly equal to the timeout is accepted.
- Tempting mistake: comparing server time only (480 kept), or not cutting a call "because the server will finish it".
- Level 1: network is above 0, one call lands exactly on the limit, and one is over only because of the network.

### `timeout-cut-cause` (dial; K904, K905, K906)
- Goal: cut at most `k` of the recent healthy calls, and free the caller within `free` ms when the server hangs.
- Ask: "Set a timeout: cut at most {k} of these calls; free the caller within {free} ms if the server hangs."
  Keep it within 110 characters after filling in.
- Case: `times` (10 caller-measured ms values, network included), `k`, `free`. Dial `timeout` 50 to 3000, step 10, start 50.
- View: strip "Recent healthy calls (ms)", the dial `timeout`.
- Judge: right if `count(times > t) <= k` and `t <= free`. `accepts`: smallest, a middle one, largest right value. Detail says which of the two failed.
- Worked case: times 80, 90, 90, 100, 110, 120, 140, 180, 600, 900; k 2; free 400. Right: 180 to 400; `accepts` 180, 290, 400.
- Belief "longer is safer, so cut nothing": 900 (wrong, caller held too long).
- Extremes: 50 and 3000, both wrong.
- Every case: `free` below the largest time, at least one right step, `k` at least 1.
- Level 1: `k` is 1 and `free` is at most 30 ms above the smallest right value.

## S03

### `backoff-times` (dial; K907, K908)
- Decide: the second each retry is sent.
- Ask: "Set the second at which each retry is sent."
- Case: `base`, `cap` (s), `retries` (2 to 5), `draws` (percent per retry, or null for plain backoff), `board.start` 0.
- Method: wait k (from 1) = `min(cap, base × 2^(k−1)) × draw_k / 100` (draw 100 when null); retry k is at the sum of waits 1..k. Generate only integer results (base and cap multiples of 4 when draws are used).
- View: facts "First try fails" "at 0 s", "First wait" "{base} s", "Longest wait" "{cap} s", "Jitter" "Full" or "None"; with jitter a strip "Random draw per retry" ("50%"). Dials `r1`.. "Retry 1 at (s)", 0 to 200.
- Example 1: base 2, cap 10, 4 retries, no jitter → waits 2, 4, 8, 10 → 2, 6, 14, 24.
- Example 2: base 4, cap 20, draws 100, 50, 25, 100 → waits 4, 4, 4, 20 → 4, 8, 12, 32.
- Seed varies: base, cap, count, draws (25, 50, 75, 100).
- Boundary: a doubled wait larger than the cap.
- Tempting mistake: the cap ignored (last retry 30 in example 1); waits that don't double; the draw added on top; answering waits instead of times.
- Level 1: draws always present, 5 retries, the cap reached at least twice.

### `retry-call` (sort; K909, K910)
- Decide: send again, or give up.
- Ask: "Sort each failed call: send it again, or give up."
- Case: `max` (tries in all, 2 to 4), `calls` `[{id, method, key, why, try}]` (6 to 8). `method` GET, PUT, DELETE, POST; `key` true only for a POST the server can safely repeat; `why` `lost` (connection dropped), `bad` (malformed), `busy` (overloaded, rejected); `try` = tries made so far.
- Method: `again` iff `why == lost` and (`method != POST` or `key`) and `try < max`; else `stop`.
- View: facts "Tries allowed" "{max} in all", "lost" "connection dropped", "bad" "malformed", "busy" "rejected: overloaded", "+key" "safe to repeat". Items `GET lost #1`, `POST+key lost #2`, `DELETE busy #1`; bins `again` "Send again", `stop` "Give up".
- Example: max 3. GET lost #1 → again; POST lost #1 → stop; POST+key lost #2 → again; PUT lost #3 → stop; DELETE bad #1 → stop; GET busy #1 → stop; DELETE lost #2 → again.
- Seed varies: max, the mix of calls.
- Boundary: `try` equal to `max` → give up.
- Tempting mistake: sending a plain POST again because no reply came.
- Level 1: every case has a POST with and without key, a call exactly at the limit, and a `busy` one.

### `backoff-times-cause` (dial; K907, K910)
- Goal: get through an outage with a try that succeeds by `deadline` s, with a try limit of at most `maxTries`.
- Ask: "Set tries and first wait: get through by {deadline} s, with no more than {maxTries} tries in all."
- Case: `outage` (the service works from this second on, that second included), `deadline`, `maxTries`, `cap`. No jitter. Dials `tries` 1 to 8, `firstWait` 1 to 10, both start 1.
- Method: try 1 at 0; wait before try n+1 = `min(cap, firstWait × 2^(n−1))`. Right if `tries <= maxTries`, and among `tries` tries the first one at or after `outage` exists and is `<= deadline`. Judge detail: over the limit, never got through, too late.
- View facts: "Service back" "from {outage} s", "Deadline", "Try limit", "Longest wait".
- Worked case: outage 9, deadline 20, maxTries 4, cap 30. Right (tries, firstWait): (4,2), (3,3), (4,3), (3,4), (4,4), (3,5), (4,5), (3,6), (4,6), (2,9), (3,9), (4,9), (2,10), (3,10), (4,10). `accepts` lists all 15.
- Belief "a short first wait and every allowed try": (4,1), wrong: tries at 0, 1, 3, 7.
- Extremes: (1,1) and (8,10), both wrong.
- Level 1: `maxTries` is smaller and `deadline` equals the time of the latest right try, with at most 5 right pairs.

## S04

### `breaker-state` (mark with parts; K911 to K914)
- Decide: the breaker's state after each call.
- Ask: "Tap the breaker's state right after each call."
- Case: `limit` (2 or 3), `window`, `openFor` (s), `toClose` (1 to 3), `calls` `[{t, ok}]` (up to 6; `ok` = what the service would answer if the call reached it). The breaker starts closed with count 0; each call ends before the next.
- Method per call at `t`: if open and `t >= openedAt + openFor` → half-open, successes 0. Closed: if `t // window` differs from the count's interval, count = 0; a failure adds 1; at `limit` → open, `openedAt = t`. Open: nothing. Half-open: a success adds 1, at `toClose` → closed with count 0; a failure → open, `openedAt = t`. Never put a call exactly on a window mark.
- View: facts "Opens at" "{limit} failures", "Count resets" "every {window} s", "Stays open" "{openFor} s", "Closes after" "{toClose} successes"; strip "Calls" (`3 s fail`); items `closed` "Closed", `open` "Open", `half` "Half-open"; one part per call ("At 3 s"), `max: 1`.
- Example: limit 2, window 10, openFor 5, toClose 2; calls 4 fail, 11 fail, 12 fail, 14 ok, 17 ok, 18 ok → closed, closed, open, open, half, closed.
- Seed varies: all four settings, call times and outcomes.
- Boundary: failures on two sides of a reset (4 and 11); a call exactly when the timer ends (17).
- Tempting mistake: a count that never resets (open at 11); an `ok` while open closes it; one trial success closes it.
- Level 1: `toClose` 2 or 3, and every case has a reset that matters and a half-open failure.

### `breaker-state-cause` (dial; K911, K912)
- Goal: the breaker stays closed through a blip and opens during a real outage by its `k`-th failure.
- Ask: "Set the fail limit: open by failure {k} of the outage, stay closed through the blip."
- Case: `window`, `blip` (failure times, up to 12), `outage` (failure times, up to 12), `k`. Two separate runs, each starting closed with count 0. Dial `limit` 1 to 10, start 1.
- Method: count per interval `t // window`. Right if no interval of `blip` holds `limit` failures, and in `outage` an interval's count first reaches `limit` at failure number `<= k`.
- View: facts "Count resets" "every {window} s", "Open by failure" "{k}", "Each run starts" "closed, count 0"; strips "Blip: fails at (s)" and "Outage: fails at (s)".
- Worked case: window 10; blip 7, 8, 9, 11, 12; outage 21 to 28; k 5. Right: 4 and 5.
- Belief "one more than all the blip's failures": 6, wrong (opens too late).
- Extremes: 1 (opens on the blip) and 10 (never opens).
- Every case: at most 3 right limits.
- Level 1: the outage crosses a reset and exactly one limit is right.

## S05

### `pool-admit` (sort; K916, K917, K918)
- Decide: which calls get a slot.
- Ask: "Sort each call: does it get a slot, or is it refused?"
- Case: `shared` `{slots, busy}` or `pools` `[{name, slots, busy}]` (2 or 3), `events` in order: `{call: name}` or `{end: name}` (`end` at level 1 only). At most 8 calls.
- Method: a call takes a free slot of its own pool (or the shared one), else it is refused; a refused call takes nothing. `end` frees one busy slot of that kind (generate it only when one is busy).
- View: facts per pool "Pay pool" "3 slots, 2 busy" or "Shared pool"; at level 0 a fact "Calls ending" "none"; at level 1 a strip with all events (at most 12); items `1 · Pay`; bins `in` "Gets a slot", `out` "Refused".
- Example: Pay 3 (2 busy), Search 4 (1 busy); calls Pay, Pay, Search, Pay, Search, Search, Search → in, out, in, out, in, in, out.
- Shared example: 7 slots, 3 busy: the first 4 calls get in, the rest are refused, whatever their kind.
- Seed varies: pool sizes, busy counts, call order, shared or split.
- Boundary: the last free slot; a refusal while another pool has free slots.
- Tempting mistake: Pay borrows a free Search slot.
- Level 1: calls end between arrivals (strip), and one pool fills while another has room.

### `pool-size` (dial; K915)
- Decide: the smallest pool for each kind of call.
- Ask: "Set the smallest pool for each kind of call that holds its load."
- Case: `kinds` `[{id, name, rate, ms}]` (2 to 4), `spare` (percent).
- Method: `ceil(rate × ms × (100 + spare) / 100000)`, integer arithmetic.
- View: one fact per kind "Pay" "40/s, 250 ms each"; fact "Spare on top" "{spare}%"; one dial per kind 0 to 200, start 0.
- Example: spare 0: Pay 40/s 250 ms → 10; Search 15/s 300 ms → 4.5 → 5; Mail 4/s 1500 ms → 6.
- Seed varies: kinds, rates, times, spare.
- Boundary: an exact whole product (no rounding up).
- Tempting mistake: pool = calls per second; rounding down.
- Level 1: spare 20, 25 or 50 percent, 3 or 4 kinds, at least one result that rounds up.

### `pool-size-cause` (dial; K915, K916, K917)
- Goal: split `total` slots so both kinds hold their normal load. `slowMs` shows how slow Pay may turn; its own pool caps what it can take.
- Ask: "Split up to {total} slots so each kind holds its normal load, whatever the other does."
- Case: `total`, `pay` `{rate, ms, slowMs}`, `search` `{rate, ms}`. Dials `pay`, `search` 0 to `total`, start 0.
- Right: `pay >= need(pay)`, `search >= need(search)`, `pay + search <= total`; need = K915 at normal time, no spare. Spare slots `total − needs` at most 8, so `accepts` lists every answer (at most 45).
- View: facts "Slots to share", "Pay" "40/s, 200 ms", "Pay when slow" "2000 ms", "Search" "20/s, 250 ms".
- Worked case: total 16; needs 8 and 5; right = every pair with pay >= 8, search >= 5, sum <= 16 (10 pairs).
- Belief "size Pay for its slow day": (16, 0), that is `min(total, need at slowMs)` and the rest to Search; wrong.
- Extremes: (0, 0) and (total, total), both wrong.
- Level 1: a `spare` percent (a fact) on both needs, and 0 or 1 slot left over.

## S06

### `failover-path` (trace with parts; K919, K920)
- Decide: which group each request reaches.
- Ask: "Walk each request from the client to where it ends."
- Case: `size` (servers in the main group, 2 to 4), `requests` `[{down, marked}]` (3 to 5): servers really down and servers the checks have marked down. Only two shapes: `down == marked` (noticed), or `down == size, marked == 0` (all just died, unnoticed). The standby is healthy.
- Method: `marked < size` → main; else standby. A request to main with `down == size` stops there.
- Paths: answered `client, router, X, router, client`; dead end `client, router, main`.
- View: diagram `client`, `router` (balancer), `main` (service, `count: size`), `stby` (service); start `client`; facts "Main group" "{size} servers", "A walk ends" "back at client, or at a dead server"; part labels "1 of 2 marked down", "2 died, unmarked".
- Example, size 2: (0,0) → answered by main; (2,0) → `client, router, main`; (2,2) → answered by stby; (1,1) → answered by main.
- Seed varies: size, count and order of states.
- Boundary: one healthy server left keeps all traffic on main.
- Tempting mistake: going to standby at the first failure, or before the checks have noticed.
- Level 1: size 3 or 4, every case has "all but one marked down" and an unmarked death.

### `failover-order` (order; K920, K921, K922)
- Decide: the order of the steps still to do. `replay` says "fixed".
- Ask: "Order the steps left: never two primaries, and writes back as soon as possible."
- Tiles: `detect` "Checks fail: A", `fence` "Cut off A", `promote` "Promote B", `send` "Send writes to B", `rebuild` "Build new standby"; distractors "Restart A as main", "Write to both".
- Case: node names (A/B, East/West, …), `done` = 0 to 3 steps of the prefix detect, fence, promote; `extras` = 1 or 2 distractors; A's state ("silent", "not answering").
- Method: the list `detect, fence, promote, send, rebuild` without the done ones.
- View: facts "A" "{state}", "Already done" (or "Nothing yet"). Tiles only for steps not done, plus extras; at least 3 tiles.
- Example: nothing done → detect, fence, promote, send, rebuild.
- Boundary: the old primary is silent: it still has to be cut off.
- Tempting mistake: promoting before cutting off A.
- Level 1: always 2 distractors, nothing done beyond detect, and A is silent in every case (it still has to be cut off).

## S07

`availability` is the gold family and gold view (plan section 4); no work here.

### `availability-cause` (dial; K7, K8, K12, K923)
- Goal: copies per stage that reach `target` within `budget`. Copies fail independently (a fact on the board).
- Ask: "Set the copies per stage: reach {target} and spend no more than {budget}."
- Case: `stages` `[{availability, price}]` (2 or 3), `target`, `budget`. Dials `s1`.. 1 to 4, start 1.
- Method: product over stages of `1 − (1 − a)^n` (exact fractions) `>= target`, and `sum(n × price) <= budget`. `accepts`: every right answer (never more than 50). Detail: below target, over budget.
- View: diagram chain, label = availability, tag = price per copy; facts "Target", "Budget", "Copies fail" "independently".
- Worked case: (0.99, 4), (0.95, 3), (0.999, 6); target 0.995; budget 24. Right: 2,2,1 (cost 20), 2,3,1 (23), 3,2,1 (24).
- Belief "the weakest stage sets it, so copy only that one": 1,4,1, wrong (below target).
- Extremes: 1,1,1 (below target) and 4,4,4 (over budget).
- Level 1: 3 stages and `budget` equal to the cheapest right cost.

## S08

### `shed-reject` (mark; K924, K925, K926)
- Decide: which requests are turned away.
- Ask: "Tap every request the server turns away."
- Case: `capacity` (units), `cheap` (bool), `requests` `[{id, level}]` in arrival order (6 to 10), level `must`, `high`, `low`, `spare`.
- Method: a full answer costs 2 units; with `cheap`, `low` and `spare` get the simpler answer for 1 unit. Serve in level order, then arrival order, while the cost fits; at the first that doesn't, reject it and everything after it in that order.
- View: facts "Server can do" "{capacity} units", "Full answer" "2 units", "Cheap answers" "Off" or "Low, Spare: 1 unit"; items `3 · Spare`.
- Example: capacity 10, cheap off: 1 Low, 2 Must, 3 Spare, 4 High, 5 Must, 6 High, 7 Low, 8 Must → served 2, 5, 8, 4, 6 → rejected 1, 3, 7. Capacity 12, cheap on: 1 and 7 also served (1 unit each) → rejected 3.
- Seed varies: capacity, cheap, the mix and order.
- Boundary: load fits exactly, nothing tapped; one unit left when a 2-unit request is next, so nothing lower is served either.
- Tempting mistake: rejecting the last arrivals.
- Level 1: cheap answers on in every case, and one unit left over that must stay unused.

### `still-worth` (sort; K927)
- Decide: whether the work can still finish in time.
- Ask: "A worker starts each request now. Sort it: work on it, or drop it."
- Case: `jobs` `[{kind, seconds}]` (1 kind at level 0, 2 at level 1), `requests` `[{id, kind, waited, limit}]` (6 to 8).
- Method: `work` iff `limit − waited >= seconds of its kind`, else `drop`.
- View: fact per kind "Read takes" "3 s"; fact "Label shows" "time gone of the caller's limit"; items `Read 6 of 10 s`; bins `work` "Work on it", `drop` "Drop it". Avoid repeated labels.
- Example: job 3 s: 2 of 10 → work; 7 of 10 → work; 8 of 10 → drop; 11 of 10 → drop; 3 of 5 → drop.
- Seed varies: job times, waits, limits.
- Boundary: time left equals the job time → work.
- Tempting mistake: keeping every request whose limit hasn't passed (8 of 10).
- Level 1: two job kinds, and every case has one request with exactly enough time and one a second short.

## Cause steps (plan section 8)

L09-S02, S03, S04, S05 and S07 all have a supporting rule; designs are under their stations. None dropped. Each needs `solve`, `accepts`, `judge`, `generate`, the oracle and at least 6 cases.

## Open points for the fact reviewer

- K912 and K925 are stricter than their sources (exact limit count; strict level order for overload), marked `simplified`.
- K920 reads the delay of health checks into the Route 53 page, which only says the choice follows health.
- K915 drops the source's use of a 99th percentile: the game gives all calls one time.
- The AWS availability page says it is kept for reference only; gold K7 and K8 already cite it.
