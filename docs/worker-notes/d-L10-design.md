# Line 10, Observability Line: family designs

Rules are in `content/knowledge/L10.json` (K1001 to K1028, plus gold K10). Line 10 has no `rush-hour` station. No title or goal needed a change, so there is no `titles.json`.

| Station | Families (step order) | Template |
|---|---|---|
| S01 | `signal-pick` | sort |
| S02 | `percentile-read`, `percentile-bucket` | dial, mark |
| S03 | `good-events`, `error-budget`, `error-budget-cause` | mark, dial, dial |
| S04 | `span-walk`, `slow-span` | trace, trace |
| S05 | `alert-symptom`, `alert-timer`, `alert-timer-cause` | sort, mark, dial |
| S06 | `rolling-batches`, `traffic-shift` | order, order |
| S07 | `scale-count`, `scale-count-cause`, `scale-signal` | dial, dial, mark |
| S08 | `load-estimate`, `capacity-fit` | dial, mark |

Suggested split: writer 1 takes S01 to S04 (8 families), writer 2 takes S05 to S08 (10 families).

Common points:
- An `ask` says what to do on the board and never states the deciding rule.
- The facts listed under each family are part of the design: the board needs them. Don't drop one for space.
- Values that only the drawing needs go in `board`. A dial's `start` comes from `board` and never equals the answer.
- Node, item and tile ids are letters, digits and hyphens. Labels: 18 characters on nodes, tiles and items, 24 on bins and dials.
- Use exact integer arithmetic for "rounded up" and "within 10%".
- Only the three cause families export `accepts` and `judge`.

## Where each rule comes from

| Rule | Source, section | Pointer |
|---|---|---|
| K1001 | otel-primer-l10, Reliability and metrics | metrics are numbers aggregated over a period |
| K1002 | same, Logs | timestamped message, not tied to one request |
| K1003 | same, Distributed traces | path of one request, made of spans |
| K1004 | cloudwatch-statistics-l10, page title heading | average is sum over sample count |
| K1005 | same | percentile gives relative standing; nearest rank is the game's method |
| K1006 | sre-slo-l10, Aggregation | averages hide the tail; p50 typical, high percentile worst case |
| K1007 | cloudwatch-statistics-l10, page title heading | applies the K1005 meaning to counts per band (our derivation) |
| K1008 | sre-workbook-slo-l10, What to Measure: Using SLIs | good over total |
| K1009 | same, Reliability Targets and Error Budgets | 100% minus the SLO, worked in request counts |
| K1010 | sre-slo-l10, Objectives | a lower-bound objective includes the bound |
| K1011 | dapper-l10, 2.1 Trace trees and spans | tree, parent id, root, start and end |
| K1012, K1013 | same | parent and child edges. One-at-a-time calls and own time are the game's model (`simplified`) |
| K1014 | sre-monitoring-l10, Symptoms Versus Causes | what is broken and why |
| K1015 | same, Tying These Principles Together | urgent, actionable, user-visible; only very definite, imminent causes |
| K1016 | prometheus-alerting-l10, Defining alerting rules | `for`: pending until true at every evaluation for the time |
| K1017 | k8s-deployment-l10, Rolling Update Deployment | Max Unavailable and Max Surge |
| K1018 | same, Rolling Back a Deployment and Failed Deployment | a stalled rollout is reported; undo is a command |
| K1019 | aws-ecs-bluegreen-l10, page title heading | prepare, test, shift, monitor, roll back or finish |
| K1020 | sre-canary-l10, A Roll Forward Deployment Versus a Simple Canary Deployment | proceed if good, roll back if bad |
| K1021 | aws-target-tracking-l10, Choose metrics | proportional to instance count; total request count is unsuitable |
| K1022, K1023 | k8s-hpa-l10, Algorithm details | ceil formula, tolerance 0.1, largest of several |
| K1024 | aws-target-tracking-l10, Define target value (and Define instance warmup time) | high target with a buffer; warming instances are not counted |
| K1025, K1026, K1027 | sre-nalsd-l10, Calculations | rate times 8.64 × 10^4 seconds, times bytes, copies, bytes to bits |
| K1028 | sre-cascading-failures, Perform capacity planning | size from peak load |

## S01

### `signal-pick` (sort; K1001, K1002, K1003)
- Decide: which signal answers a question.
- Ask: "Put each question on the signal that answers it."
- Case: `items` `[{id, label, about}]` (6 to 8), `about` one of `many` (a number across many requests), `route` (where one request went or waited), `event` (what one service wrote down about one event).
- Method: `many` → `metric`, `route` → `trace`, `event` → `log`.
- View: bins "Metrics", "Logs", "Traces". Facts: "Each item" "a question someone asks".
- Pool (exact text, `about`):
  - many: "Errors per minute?", "CPU up this week?", "Orders per hour?", "Has load doubled?", "How full is disk?", "Are many slow now?", "Sign-ups today?".
  - route: "Where did #81 go?", "#42: slowest hop?", "#63 waited where?", "#18 called what?", "#77: which path?", "#29: time per hop?".
  - event: "Error text for #7?", "SQL run at 9:14?", "Startup warnings?", "File that failed?", "IP refused at 3am?", "Value #5 received?".
- Example: "Errors per minute?" → metric, "Where did #81 go?" → trace, "Error text for #7?" → log, "Are many slow now?" → metric, "#42: slowest hop?" → trace, "Startup warnings?" → log.
- Seed varies: which items; at least 2 per bin. `replay`: "fixed pool".
- Boundary: "Error text for #7?" names one request but asks what a service wrote → log.
- Tempting mistake: "Are many slow now?" → traces, because it is about slowness.
- Level 1: 8 items; always "Are many slow now?" or "Has load doubled?", and at least one event item that names a request number.

## S02

### `percentile-read` (dial; K1004, K1005, K1006)
- Decide: the p50, p90 and average of a short list of times.
- Ask: "Set the p50, the p90 and the average of these request times."
- Case: `times` (10 whole milliseconds, multiples of 10, in arrival order, so the sum is a multiple of 100); `board.start`.
- Method: sorted = ascending. `p(N)` = sorted[ceil(N × count / 100) − 1]. `mean` = sum / count.
- View: one strip "Times, as they came" (items "900 ms"); facts "p50, p90" "nearest rank: sort fastest first", "Place" "N% of the count, rounded up"; dials `p50`, `p90`, `mean` ("Average"), 0 to 3000, step 10, unit ms.
- Example: 40, 60, 50, 900, 70, 50, 80, 60, 1500, 90 → sum 2900; p50 60 (place 5), p90 900 (place 9), average 290.
- Seed varies: the times; one or two much larger than the rest, so average and p50 differ.
- Boundary: with 10 values p90 is the ninth, not the largest.
- Tempting mistake: p90 = largest (1500); p50 = average; reading the middle of the unsorted strip.
- Level 1: 12 values (a full strip), dials p50, p90 and `p95`, plus `mean`. Places need rounding up (11th and 12th). Sum must be divisible by 120.

### `percentile-bucket` (mark, max 1; K1005, K1007)
- Decide: which time band holds a high percentile.
- Ask: "Tap the time band that holds the {p} value."
- Case: `bands` `[{id, label, count}]` (4 to 6, fastest first), `percent` as a string ("95", "99").
- Method: rank = ceil(percent × total / 100). Answer = first band whose running total is at least rank.
- View: items = bands, label `≤100 ms: 930` (last `>1 s: 10`); facts "Requests", "Find", "Each tile" "how many took that long".
- Example: ≤100: 930, ≤300: 40, ≤1 s: 20, >1 s: 10; p99 → rank 990; running 930, 970, 990 → `≤1 s`.
- Seed varies: counts, band edges, percent; total 1,000 or 2,000.
- Boundary: running total exactly equal to the rank: that band holds it (the example).
- Tempting mistake: p99 = slowest band, or the band with about 1% of the requests.
- Level 1: percent "99.9" also, total up to 20,000, and the running total hits the rank exactly or misses it by 1.

## S03

### `good-events` (mark; K1008)
- Decide: which requests count as good.
- Ask: "Tap every request that counts as good."
- Case: `limitMs`, `items` `[{id, status, ms}]` (8 to 10), `status` 200, 500 or 503.
- Method: good when `status` is 200 and `ms <= limitMs`.
- View: items labelled `200 in 120 ms`; facts "Good means" "no server error, and {limitMs} ms or less".
- Example: limit 300: 200/120 good, 200/900 not, 500/40 not, 200/300 good, 503/20 not.
- Seed varies: limit, statuses, times. Each case has a fast error, a slow 200 and a 200 exactly at the limit.
- Boundary: exactly at the limit is good.
- Tempting mistake: every 200 is good; every fast answer is good.
- Level 1: two limits, `limitMs` per route: items carry `route` ("read" or "write"), facts give a limit for each, label `read 200 250 ms`.

### `error-budget` (dial and a flag; K1009, K1010)
- Decide: the budget for the window, how many more failures fit, and whether the objective is already missed.
- Ask: "Set the error budget and how many more may fail. Flag it if the objective is missed."
- Case: `target` (string "99", "99.5", "99.9", "99.95"), `requests` (all requests in the window), `failed`; `board.start`.
- Method: `budget` = requests × (100 − target) / 100 (whole number), `more` = max(0, budget − failed), `missed` = failed > budget.
- View: facts "Objective" "{target}% good", "Window" "30 days", "Requests in window", "Failed so far"; dials `budget`, `more` (0 to 5000, step 5); flag `missed` "Objective missed".
- Example: 99.9, 200,000 requests, 200 failed → budget 200, more 0, not missed.
- Seed varies: target, requests, failed; budgets are multiples of 5.
- Boundary: failed equal to budget (the example).
- Tempting mistake: flagging it as missed when the budget is exactly used; budget = target share of requests.
- Level 1: the window is given as requests a day and a number of days, and `failed` is within 5 of the budget on either side or equal to it.

### `error-budget-cause` (dial; K1009, K1010)
- Goal: a target that the objective survives after outage A and doesn't after outage B.
- Ask: "Set an objective that survives {mustFit} failures but not {mustBreak}."
- Case: `requests` (window), `mustFit`, `mustBreak` (failures, mustFit < mustBreak). Limits: dial `target` 98.00 to 99.99, 2 decimals, unit %.
- Right when `mustFit * 100 <= requests * (100 − target)` and `mustBreak * 100 > requests * (100 − target)`. Compute with target in hundredths.
- View: facts "Window" "30 days", "Requests in window", "Outage A fails", "Outage B fails", "Objective means" "lowest share of good requests".
- Worked case: 1,000,000 requests, A 2,000, B 5,000 → every target from 99.51 to 99.80 (30 values). Give all 30 in `accepts`.
- Belief: "a budget used exactly up is already broken" → 99.50, which B fits exactly, so it is wrong.
- Extremes: 98.00 (B fits) and 99.99 (A doesn't fit), both wrong.
- `judge` detail: `aFits`, `bBreaks`.
- Seed: vary requests, A and B; 1 to 66 right settings; `start` 98.00 (never right).
- Level 1: requests are given per day with a 28-day window, and B is at most 1.5 times A.

## S04

Both families use a `diagram` of 5 to 6 service nodes (ids such as `gw`, `auth`, `orders`, `stock`, `db`) with more links than the trace uses, so the drawing doesn't show the call tree. The token starts on the root span's service.

Case fields: `spans` `[{id, node, parent, startMs, ms}]`, listed in shuffled order ("as collected"). View strip "Spans, as collected": item label = service name, sub = `at 60, by Gateway` (root: `at 0, no parent`), and the length in facts or in the label (`Orders 220 ms`, at most 18 characters). Facts "Calls" "one at a time; each replies first".

### `span-walk` (trace; K1011, K1012)
- Decide: the order the request visited the services, there and back.
- Ask: "Move the request through the calls in the order they ran, and back to the gateway."
- Method: walk(span): for each child by `startMs`: add child's node, walk(child), add this span's node again. Answer starts with the root node.
- Example: gw at 0 (300 ms); auth at 10 by gw (40); orders at 60 by gw (220); stock at 70 by orders (50); db at 130 by orders (130). Answer gw, auth, gw, orders, stock, orders, db, orders, gw.
- Seed varies: tree shape (4 to 6 spans), services, times, list order. Children never overlap and end before their parent.
- Boundary: the last nested call still replies to its parent before the gateway gets the answer.
- Tempting mistake: following the list order, or going from one child straight to the next.
- Level 1: three levels deep, and one service is called twice by the same parent.

### `slow-span` (trace; K1011, K1013)
- Decide: which service has the most time of its own.
- Ask: "Follow the calls from the gateway to the service with the most time of its own."
- Method: own = `ms` − sum of direct children's `ms`. Unique maximum, never the root. Answer = the chain of parents from the root down to it. Each service appears once per case, so the chain is one path.
- View: same as `span-walk`; fact "Own time" "span length minus its direct calls".
- Example: gw 600 (at 0); auth 40 by gw; orders 500 by gw (at 60); pricing 420 by orders (at 70); tax 90 by pricing (at 80); db 60 by orders (at 495). Own: gw 60, auth 40, orders 20, pricing 330, tax 90, db 60. Answer gw, orders, pricing.
- Seed varies: tree, lengths, which span wins (depth 1 to 3).
- Boundary: the span with the biggest length under the root (orders) is mostly waiting.
- Tempting mistake: going to the longest span.
- Level 1: the winner is 3 calls deep, its own time beats the next by at most 20 ms, and one parent has two children.

## S05

### `alert-symptom` (sort; K1014, K1015)
- Decide: which findings should page a person.
- Ask: "Put each finding where it belongs: page someone, or let it wait."
- Case: `items` `[{id, label, harm}]` (6 to 8), `harm` `now`, `soon` or `none`.
- Method: `now` and `soon` → `page`; `none` → `wait`.
- View: bins "Page now", "Can wait".
- Pool (exact text, `harm`):
  - now: "Checkout fails 8%", "Logins fail 20%", "Pages take 12 s", "Search shows error", "No emails arrive", "Uploads all fail".
  - soon: "DB disk full in 1h", "Cert ends in 2 h", "No free IDs in 1h".
  - none: "CPU 90%, all fast", "1 of 9 copies down", "Disk 70%, weeks on", "Test system down", "Memory 80%, level", "Queue up, no delay", "Spare disk failed".
- Seed varies: which items; at least 2 per bin and at least one `soon`. `replay`: "fixed pool".
- Boundary: "DB disk full in 1h": nothing is broken yet, but harm is certain and near → page.
- Tempting mistake: paging for "CPU 90%, all fast" or "1 of 9 copies down".
- Level 1: 8 items with at least two `soon` or two alarming-looking `none` items.

### `alert-timer` (mark, max 1; K1016)
- Decide: at which check the alert fires, if any.
- Ask: "Tap the check where the alert fires. Tap none if it never does."
- Case: `limit` (%), `wait` (2 to 4 minutes), `readings` (8 to 12 whole percents, one a minute from 9:01).
- Method: bad = reading > limit. Fires at the first check `i` where checks `i − wait` to `i` are all bad. Answer `["m<i>"]` or `[]`.
- View: items = checks labelled `9:04 · 7%`; facts "Bad check" "errors above {limit}%", "Wait" "{wait} min after the first bad check", "Checks" "one a minute".
- Example: limit 5, wait 3; readings 2, 3, 8, 9, 4, 7, 9, 8, 6, 3 → bad at 9:03, 9:04, then reset; bad 9:06 to 9:09 → fires at 9:09.
- Seed varies: limit, wait, readings; about one case in six never fires.
- Boundary: a reading equal to the limit is not bad and resets the wait.
- Tempting mistake: firing on the third bad reading (9:08), or counting across a good check.
- Set `first` to a case with one unbroken run.
- Level 1: wait 4, one reading equal to the limit inside a long run, and an earlier run one check too short.

### `alert-timer-cause` (dial; K1014, K1015, K1016)
- Goal: page during the real outage by a deadline, and at no other check.
- Ask: "Set limit and wait: page by {deadline} for the outage, and never outside it."
- Case: `readings` (12 percents), `outage` `[from, to]` (check numbers), `by` (check number). Limits: dials `limit` 1 to 20 (%), `wait` 0 to 8 (min).
- Right when the alert (K1016) fires at least once, every check where it is firing lies in the outage, and the first one is at or before `by`. It stays firing at each later bad check of the same run.
- View: facts "Real outage" "9:07 to 9:11", "Page by" "9:10", "Fires when" "bad for the whole wait after the first bad check", "Bad check" "errors above the limit"; strip "Errors each minute" (items "14%", sub "9:03").
- Worked case: 1, 2, 14, 15, 2, 1, 6, 7, 8, 7, 6, 2; outage checks 7 to 11; by check 10. Right (limit, wait): (2,2) (2,3) (3,2) (3,3) (4,2) (4,3) (5,2) (5,3) (6,2).
- Belief: "the blip reads highest, so a high enough limit filters it out; page at once" → (10, 0): fires only on the blip.
- Extremes: (1, 0) fires everywhere; (20, 8) never fires. Both wrong.
- `judge` detail: `paged`, `inTime`, `falsePage`.
- Seed: a short high blip, a longer lower outage, and at least one quiet check of 0 or 1 between them. `start` (1, 0).
- Level 1: the blip lasts 3 checks and the deadline leaves one right wait. Example 1, 0, 12, 14, 13, 1, 6, 7, 8, 7, 6, 1 (same outage and deadline) → only limit 1 to 5 with wait 3.

## S06

### `rolling-batches` (order, `repeat: true`; K1017, K1018)
- Decide: the steps of a rolling update with its limits, and of its undo.
- Case: `copies` (3 to 8), `extra` and `missing` (one is 0, the other the batch size 1 to 3), `badAfter` (null, or the number of finished batches after which the team undoes).
- Method: batches = ceil(copies / size). Forward batch: `extra > 0` → `add-new`, `ready`, `drop-old`; else → `drop-old`, `add-new`, `ready`. Do all batches, or `badAfter` of them (fewer than all) and then as many undo batches: `extra > 0` → `add-old`, `ready`, `drop-new`; else → `drop-new`, `add-old`, `ready`. At most 12 steps.
- Tiles: `add-new` "Add new batch", `drop-old` "Stop old batch", `ready` "Wait till ready", `add-old` "Add old batch", `drop-new` "Stop new batch".
- Ask: "Order every step until only the new version runs." With `badAfter`: "Order every step until only the old version runs."
- View: facts "Copies", "Batch size", "Extra allowed", "May be missing", "Team undoes" ("after batch 1" or "never").
- Example: 3 copies, extra 1, missing 0 → (add-new, ready, drop-old) × 3. 4 copies, extra 0, missing 2, undo after 1 → drop-old, add-new, ready, drop-new, add-old, ready.
- Seed varies: copies, mode, size, badAfter.
- Boundary: 5 copies in batches of 2 → 3 batches, the last one smaller.
- Tempting mistake: stopping old copies first when none may be missing; going on with new batches after the undo decision.
- Level 1: always an undo after 2 batches, with copies more than 2 × size.

### `traffic-shift` (order; K1019, K1020)
- Decide: the steps of a blue-green or canary release, with the way back.
- Case: `service` (a made-up name), `strategy` `blue-green` or `canary`, `fails` `none`, `private-test` (blue-green only) or `real-traffic`, `share` (canary, 1 to 25).
- Tiles (8): `start` "Start new set", `test` "Test it privately", `some` "Send it a share", `all` "Send all to new", `watch` "Watch and compare", `back` "Send all to old", `drop-old` "Remove old set", `drop-new` "Remove new set".
- Method:
  - blue-green, none: start, test, all, watch, drop-old.
  - blue-green, private-test: start, test, drop-new.
  - blue-green, real-traffic: start, test, all, watch, back, drop-new.
  - canary, none: start, some, watch, all, drop-old.
  - canary, real-traffic: start, some, watch, back, drop-new.
- Ask: "Order the steps until only one set of copies is left."
- View: facts "Release" (Blue-green or Canary), "Service", "Problem shows" ("nowhere", "in private test", "on real users"), "Canary share" for canary.
- Seed varies: service (8 names), strategy, fails, share. `replay`: "fixed flows".
- Boundary: a failed private test: traffic never moved, so there is no "send back".
- Tempting mistake: canary that moves everyone before watching; sending traffic back after a test that never moved it.
- Level 1: two releases in `parts`, one of each strategy, at least one with a problem.

## S07

### `scale-count` (dial; K1022, K1023)
- Decide: how many machines the autoscaler asks for.
- Ask: "Set how many machines the autoscaler asks for now."
- Case: `machines`, `signals` `[{name, now, target}]` (1 or 2), `min`, `max`; `board.start`.
- Method: per signal: `machines` if `10 * abs(now − target) <= target`, else ceil(machines × now / target). Take the largest, then clamp to `min`..`max`.
- View: diagram client, balancer, service with `count`, monitor; facts "Machines now", "CPU" "80%, target 50%", "Requests each" "90, target 100", "Allowed" "2 to 20", "No change within" "10% of target". Dial `wanted` 1 to 30.
- Example: 4 machines, CPU 80/50 → 7; requests 90/100 → 4 (within 10%). Answer 7.
- Seed varies: machines, readings, targets, limits.
- Boundary: a reading exactly 10% from its target changes nothing.
- Tempting mistake: averaging the signals; rounding down; obeying only the first signal.
- Level 1: two signals that point in opposite directions, one exactly at the 10% edge in some cases, and the minimum or maximum cuts the result.

### `scale-count-cause` (dial; K10, K1022, K1024)
- Goal: machines already running carry a sudden jump, and the count afterwards stays within the limit.
- Ask: "Set the target: survive the jump while new machines start, within {max} machines."
- Case: `capacity` (requests a second one machine can serve), `load` now, `jump` (more than 1.1 × load), `max`. Limits: dial `target` (requests a second per machine) 10 to `capacity`, step 5.
- Right when ceil(load / target) × capacity >= jump and ceil(jump / target) <= max.
- View: facts "One machine serves", "Load now", "Sudden jump to", "Machine limit", "Running now" "load ÷ target, rounded up"; diagram as in `scale-count`. Add fact "New machines" "serve nothing until ready".
- Worked case: capacity 100, load 600, jump 900, max 20 → 45, 50, 55, 60, 65, 70 (all in `accepts`).
- Belief: "a high target wastes less, so aim near full" → 90: 7 machines carry only 700.
- Extremes: 10 (needs 90 machines) and 100 (no spare room), both wrong.
- `judge` detail: `survives`, `withinLimit`, `running`, `wanted`.
- Seed: keep 10 and `capacity` both wrong, and at most one third of the settings right. `start` 10.
- Level 1: at most 3 right settings. Example: capacity 100, load 600, jump 900, max 13 → only 70.

### `scale-signal` (mark; K1021)
- Decide: which readings the autoscaler can steer by.
- Ask: "Tap every signal the autoscaler could steer by."
- Case: `signals` `[{id, name, base, moreMachines, moreLoad}]` (5 to 7): readings at 2 machines, at 4 machines with the same load, at 2 machines with double load.
- Method: usable when `moreMachines * 2 == base` and `moreLoad == base * 2`.
- View: items labelled `CPU each: 40%` (the base reading); strips "4 machines, same load" and "2 machines, double load" (item label = reading, sub = signal name); facts "Items show" "readings at 2 machines".
- Pool: usable: "CPU each" (40, 20, 80), "Requests each" (500, 250, 1000), "Jobs waiting each" (80, 40, 160), "Bytes sent each" (60, 30, 120). Not usable: "All requests" (1000, 1000, 2000), "Whole queue" (160, 160, 320), "Wait time, ms" (200, 120, 900), "Memory used" (70, 68, 72), "Disk used" (35, 35, 36), "Traffic share" (50, 25, 50).
- Seed varies: which signals and their values; at least 1 usable and 2 not.
- Boundary: "Traffic share" halves with more machines but doesn't follow load: not usable.
- Tempting mistake: "All requests", which follows traffic but not machine count.
- Level 1: always includes both "All requests" or "Whole queue" and "Traffic share", plus 2 usable.

## S08

Board facts must show the day length and units in every case: "Units" "day 86,400 s · 1 KB = 1,000 B · byte = 8 bits".

### `load-estimate` (dial; K1025, K1026, K1027, K1028)
- Decide: peak requests a second, peak reply bandwidth and stored data.
- Ask: "Estimate the peak requests, the peak reply bandwidth and the storage."
- Case: `users` (a multiple of 86,400 or of 43,200), `requests` per user per day, `peak` factor (2 to 5), `replyKB`, `writeKB` stored per user per day, `days`, `copies`; `board.start`.
- Method: peakRate = users × requests / 86400 × peak. mbps = peakRate × replyKB × 1000 × 8 / 1,000,000. storageGB = users × writeKB × 1000 × days × copies / 1,000,000,000.
- View: facts "Each day" "432,000 users, 20 requests each", "Peak" "3 × the average", "Each reply" "50 KB", "Stored" "5 KB per user a day", "Kept" "200 days, 2 copies", "Units" (above). Dials `peakRate` (0 to 5000, step 10), `mbps` (0 to 4000, step 8), `storage` (0 to 5000, unit GB).
- Example: 432,000 × 20 = 8,640,000 a day → 100 a second, peak 300; 300 × 50 KB = 15 MB/s = 120 Mbps; 2.16 GB a day × 200 × 2 = 864 GB.
- Seed varies: all inputs; every step stays a round number.
- Boundary: the last step is bytes to bits (15 becomes 120).
- Tempting mistake: 15 in the Mbps dial; average instead of peak; one copy only.
- Level 1: facts give total accounts and the share active each day; 3 copies; storage dial in TB with 1 decimal.

### `capacity-fit` (mark; K10, K1025, K1026, K1027, K1028)
- Decide: which of the planned parts are too small.
- Ask: "Tap every planned part that is too small for this estimate."
- Case: the `load-estimate` inputs, plus `perServer` (requests a second) and `plan` `{servers, linkMbps, diskTB}` (`diskTB` as a decimal string).
- Method: need servers = ceil(peakRate / perServer); need link = mbps; need disk = storage. Too small when planned < needed.
- View: items "Servers: 3", "Link: 40 Mbps", "Disk: 2 TB"; facts "Each day" "864,000 users, 10 requests each", "Peak" "3 × the average", "Each reply" "20 KB", "Each server" "100 requests/s", "Stored" "10 KB per user a day, 100 days, 3 copies", "Units" (above). Six facts is the limit.
- Example: 100 a second, peak 300 → 3 servers (planned 3: enough); 6 MB/s = 48 Mbps (planned 40: too small); 2,592 GB (planned 2 TB: too small). Answer `link`, `disk`.
- Seed varies: inputs and plan; 0 to 3 parts too small, rarely none.
- Boundary: a part that exactly covers the need is enough.
- Tempting mistake: checking the link in megabytes (6 < 40, so "fine"); disk without copies.
- Level 1: every case has one part exactly at its need and one just under it.
