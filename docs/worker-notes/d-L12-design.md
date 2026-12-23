# Line 12, Architecture Line: family designs

Rules are in `content/knowledge/L12.json` (K1201 to K1230, no gold rules). Station files are in `content/lines/L12/`. No titles or goals needed a correction, so there is no `titles.json`. L12-S08 has no cause step (c-lines point 6: it waits for the owner).

| Station | Play | Families (step order) | Template |
|---|---|---|---|
| S01 | workshop | `boundary-breaks`, `release-unit` | sort, mark |
| S02 | workshop | `data-owner`, `store-links` | sort, connect |
| S03 | workshop | `must-wait`, `wait-time` | sort, dial |
| S04 | journey | `name-to-instance` | trace |
| S05 | journey | `event-fanout` | trace |
| S06 | workshop | `cqrs-route`, `read-lag` | sort, dial |
| S07 | journey | `replay-state`, `append-check` | order |
| S08 | workshop | `warm-or-cold`, `function-bill` | sort, dial |

Suggested split: writer 1 takes S01 to S04 (7 families), writer 2 takes S05 to S08 (7 families).

Common points:
- An `ask` says what to do on the board and never states the deciding rule. Use the ask given per family.
- A case `note` says what it tests, never its answer. No `view.replay`.
- Values only the drawing needs go in `board`. A dial `start` comes from `board` and never equals the answer.
- `generate(seed, tag, level = 0)`. Put the "Level 1" line of each family in `family.json` as `levels`.
- Ids are letters, digits and hyphens. No family needs `accepts`.
- Set the station step's `first` if the first case in `cases.json` is a boundary or a trap.
- Reuse the node ids of the station card where the same part is meant.

## Where each rule comes from

| Rule | Source, section | Pointer |
|---|---|---|
| K1201 | shopify-modular-monolith, Modular Monoliths | one application, no added deployment units; "ships whole" is our reading |
| K1202 | same, Isolating Dependencies | access only through the component's public API |
| K1203 | same | component owns its data; cross-boundary data coupling is a violation |
| K1204 | same, Microservice Architecture | crossing the network adds latency, lowers reliability |
| K1205 | azure-ms-data, page title heading | private store per service, no direct access |
| K1206 | same (Note box) | shared server is fine, shared schema or tables is not |
| K1207 | same, Approaches to managing data | single source of truth, copies are eventual |
| K1208 | same | chatty services: merge or redraw |
| K1209 | azure-ms-communication, Drone Delivery: Choosing the messaging patterns | synchronous because the caller needs each response |
| K1210 | same, Synchronous versus asynchronous messaging | failure isolation bullet |
| K1211 | same | responsiveness bullet: waiting chain adds latency; the sum is arithmetic |
| K1212 | k8s-service, Defining a Service | controller matches selector, updates the backend list |
| K1213 | k8s-probes, Readiness probe | failed readiness removes the Pod's address |
| K1214 | azure-ms-communication, Challenges | load balancing: stable address, traffic forwarded to one pod |
| K1215 | k8s-dns, A/AAAA records | normal: cluster IP; headless: set of Pod IPs |
| K1216, K1218 | azure-servicebus-topics, Topics and subscriptions | each subscription a copy; consumers of one compete |
| K1217 | same, Subscription filters | filtered subset; all by default |
| K1219 | azure-pubsub, Solution | benefits list: broker retains, faults isolated |
| K1220 | azure-cqrs, Solution | commands update, queries never alter |
| K1221 | same, Separate models in a single data store | write model validates, read model serves queries |
| K1222 | same, Problems and considerations | eventual consistency, stale reads |
| K1223 | azure-event-sourcing, Solution | rehydration by replaying the stream |
| K1224 | same, Problems and considerations | versioning events: never update, compensate |
| K1225 | same | entity state re-creation: snapshot plus later events |
| K1226 | same, Pattern advantages | optimistic concurrency rejects the append |
| K1227 | aws-lambda-scaling, Understanding and visualizing concurrency | free environment reused, else new |
| K1228 | same, Understanding reserved concurrency and provisioned concurrency | throttling when concurrency runs out |
| K1229 | aws-lambda-pricing, Lambda Event Functions Pricing | requests plus GB-seconds |
| K1230 | aws-lambda-environment, Shutdown phase | kept for a while, terminated, don't assume it persists |

## S01

### `boundary-breaks` (sort; K1202, K1203)
- Decide: for each access between modules, does it respect the boundary?
- Ask: "Sort each use of another module."
- Case: `modules` `[{name, offers: [fn], table}]` (2 or 3), `uses` `[{id, by, kind: "call"|"read"|"write", module, target}]` (5 to 7). `by` is never `module`. Module names of at most 5 letters (Shop, Tax, Bill, Ship, Stock, Web), functions at most 6 (charge, refund, rate, hold, quote, round), tables at most 5 (rates, bills, stock), so labels stay within 18.
- View: facts per module "Bill offers" = "charge, refund" and "Bill's table" = "bills" (up to 6 facts). Bins `keeps` "Respects boundary", `breaks` "Breaks boundary". Item label: "Shop: Bill.charge" for a call, "Shop reads bills" or "Shop writes bills" for a table.
- Answer: `breaks` if a call's target is not in that module's `offers`, or the kind is `read` or `write`; else `keeps`.
- Example: Bill offers charge, refund (table bills); Tax offers rate (table rates). Shop: Bill.charge keeps; Shop: Tax.rate keeps; Ship reads rates breaks; Shop: Tax.round breaks; Shop writes bills breaks.
- Seed: modules, offered names, uses. Level 1: three modules, 7 uses, at least one read and one internal call.
- Boundary: a read that changes nothing (`boundary-read-only`). Tempting: same codebase and database, so it is fine (`trap-shared-db`).

### `release-unit` (mark on a diagram; K1201)
- Decide: which modules are shipped again after a change.
- Ask: "Tap every module that has to be shipped again."
- Case: `modules` (4 to 6 names), `units` (list of lists of names, 1 to 3, every module in exactly one), `changed` (1 or 2 names); `board.nodes` (piece `service`), `board.zones` (one per unit, labels "App 1", "App 2").
- View: fact "Changed" = names; `diagram` from `board`, no links, no `items`.
- Answer: every module in a unit that holds a changed module.
- Example: units [Shop, Bill, Stock], [Search]; changed Bill: answer shop, bill, stock.
- Seed: names, grouping, changed. Never every module. Level 1: three units, two changed modules.
- Boundary: the changed module is alone in its unit (`boundary-own-unit`). Tempting: only the changed module (`trap-one-module`).

## S02

### `data-owner` (sort; K1205, K1207)
- Decide: which service owns each table.
- Ask: "Put each table in the service that should own it."
- Case: `services` (2 or 3 names), `tables` `[{id, name, writer, readers: [{service, perMin}]}]` (4 to 6). One writer each.
- View: strips "Writes" (items "Shop: orders") and "Reads per minute" (items "Stats: orders 900", at most 12). Bins are the services (piece `service`), items the tables (piece `database`).
- Answer: each table's `writer`.
- Example: orders written by Shop, read 900/min by Stats; prices written by Catalog, read by Shop: orders to shop, prices to catalog.
- Seed: names, writers, readers, rates. At least one table whose busiest reader is not its writer. Level 1: three services, six tables, two such tables.
- Boundary: a reader that reads a hundred times more than the writer writes or reads (`boundary-heavy-reader`). Tempting: give the table to the busiest reader (`trap-reader-owns`).

### `store-links` (connect; K1205, K1206)
- Decide: which links meet each service's needs.
- Ask: "Draw the links that meet every need."
- Case: `services` `[{id, keeps: word, needs: [word]}]` (2 or 3); `needs` lists the other services' words only; `board.nodes`: each service and its own store ("Shop data").
- View: facts "Shop keeps" = "orders", "Shop needs" = "orders, prices" (own word included), up to 6. `directed: true`, links start empty.
- Answer: one link from each service to its own store, and one from a service to the owner service for each needed word it does not keep.
- Example: Shop keeps orders, needs orders and prices; Catalog keeps prices: shop to shop-db, catalog to catalog-db, shop to catalog.
- Seed: services, words, needs. Level 1: three services and at least two needs across services.
- Boundary: two stores on one server, stated as a fact "Both stores: one server"; the answer does not change (`boundary-one-server`). Tempting: link to the other service's store (`trap-reach-in`).

## S03

### `must-wait` (sort; K1209, K1210)
- Decide: which calls the request waits for.
- Ask: "Sort each call: wait for it, or send a message."
- Case: `shows` (words the reply to the user shows), `calls` `[{id, service, gives}]` (4 to 6).
- View: fact "The reply shows" = `shows`. Bins `wait` "Wait for it", `send` "Send a message". Item label "Pay: approval", "Mail: receipt" (at most 18).
- Answer: `wait` if `gives` is in `shows`, else `send`.
- Example: reply shows approval, seat: Pay: approval and Seats: seat wait; Mail: receipt and Stats: count send.
- Seed: pool of (service, gives) pairs and which ones the reply shows; at least one of each bin. Level 1: six calls.
- Boundary: a slow call whose result the reply shows, given as a fact "Pay takes 2 s" (`boundary-slow-needed`). Tempting: a weighty job the reply does not show, such as a bank transfer record (`trap-important`).

### `wait-time` (dial with a flag; K1210, K1211)
- Decide: the reply time, and whether the request survives one service being down.
- Ask: "Set the reply time with all up. Does it still work with the named one down?"
- Case: `ownMs`, `sendMs`, `calls` `[{id, label, ms, waits}]` (2 to 4), `down` (a call id); `board.start`, `board.nodes` (node `app` plus one per call, `tag` = "200 ms"), `board.links` (dashed when not waited).
- View: facts "Own work", "Each send", "Calls run" = "one by one", "Down" = the label. Dial `replyMs` "Reply time" (0 to 2000, step 5, unit ms). Flag `works` "Still works". Expect `{parts:[{replyMs}], flags:{works}}`.
- Answer: `replyMs = ownMs + sum(ms where waits) + sendMs * (count not waited)`; `works = down is not waited`.
- Example: own 30, send 5, Stock 40 and Pay 200 waited, Mail 300 sent, Mail down: 275, works true.
- Seed: times (multiples of 5), which wait, which is down. Level 1: four calls, at least two sent.
- Boundary: the down one is waited for, so `works` is false (`boundary-waited-down`). Tempting: adding the receiver's time (`trap-adds-mail`).

## S04

### `name-to-instance` (trace; K1212 to K1215)
- Decide: the path from the name to the instance that answers.
- Ask: "Walk the request from the name as far as it gets."
- Case: `selector`, `headless`, `pods` `[{id: "pod-a", app, ready}]` (3); at most one pod has `app == selector` and `ready`. `board.nodes`: `app` "Caller", `dns` "DNS", `svc` "Service IP", pods with `tag` "app pay". `board.links`: app-dns, app-svc, svc to each pod, app to each pod (dashed). The drawing is the same for both kinds; the facts say which it is.
- View: facts "Selector" = "app = pay", "Service kind" = "normal" or "headless", "Fails readiness" = pod names or "none". `start: "app"`.
- Answer: normal: app, dns, app, svc, then the eligible pod. Headless: app, dns, app, then the eligible pod. No eligible pod: the path stops at `svc` (normal) or at `app` after DNS (headless). A headless name with no listed instance gets no address.
- Example: selector pay, normal, pod-a pay not ready, pod-b cart ready, pod-c pay ready: `["app","dns","app","svc","pod-c"]`.
- Seed: selector, apps, readiness, headless. Level 1: a not-ready pod with the right label and a ready pod with another label both present.
- Boundary: no eligible pod (`boundary-empty-list`). Tempting: the matching pod that is not ready (`trap-not-ready`). Include both kinds.

## S05

### `event-fanout` (trace with one part per service; K1216 to K1219)
- Decide: how far each service's copy gets.
- Ask: "For each service, follow the event as far as its copy gets."
- Case: `event` (`paid`, `shipped` or `cancelled`), `subs` `[{id, name, takes: null or [kinds], instances: [{id, up}]}]` (3; at most one sub has 2 instances, and at most one of those two is up). `board.nodes`: `pub` "Orders", `topic` "Topic", `q-<id>` with `tag` "takes all" kept to 10 characters ("all", "paid"), instance nodes (9 nodes at most, labels of at most 12). Links one way from left to right.
- View: facts "Event" = "order paid", "Down now" = names or "none". `parts` one per sub: `{label: name, start: "pub"}`.
- Answer per sub: filtered out: pub, topic. Matches, no instance up: pub, topic, q. Matches: pub, topic, q, the instance that is up.
- Example: paid; Mail takes all with Mail A down and Mail B up; Stock takes paid, up; Audit takes cancelled: `["pub","topic","q-mail","mail-b"]`, `["pub","topic","q-stock","stock"]`, `["pub","topic"]`.
- Seed: event kind, filters, up flags, names. Level 1: one filtered sub, one down sub and one two-instance sub together.
- Boundary: a subscriber that is down, so its copy stays in its subscription (`boundary-down-waits`). Tempting: the event goes to one service only (`trap-one-taker`).

## S06

### `cqrs-route` (sort; K1220, K1221)
- Decide: which model handles each request.
- Ask: "Send each request to the model that handles it."
- Case: `items` `[{id, label}]` (5 to 7) from a pool in `solve.js`; set `replay` to say "fixed".
- View: bins `write` "Write model" (piece `service`), `read` "Read model" (piece `database`).
- Answer: `write` if the request changes data, else `read`.
- Pool (changes): Cancel booking, Check out cart, Take next ticket, Mark all as read, Check in a guest, Hold a seat, Use a voucher, Rename playlist, Pay the invoice, Vote on a post, Draw next number, Leave a review. Pool (reads): Show my bookings, Count free seats, Check the price, Preview the total, Search the menu, Download receipt, List open orders, See order status, Read the reviews, View the voucher, Find a playlist, Show queue length.
- Seed: which items; at least two of each bin. Level 1: seven items, including a "take" item and a "check" item that reads.
- Boundary: a request that returns a value and also changes data, "Take next ticket" (`boundary-returns-and-changes`). Tempting: sorting by the first word, "Check in a guest" against "Check the price" (`trap-first-word`).

### `read-lag` (dial; K1221, K1222)
- Decide: what each store holds at a given moment.
- Ask: "Set the free seats each store shows at the read."
- Case: `start`, `lagS`, `changes` `[{atS, delta}]` (3 to 5, times rising), `readAtS`; `board.start`. A change that would take the write store below 0 is refused by the write model and reaches neither store.
- View: fact "Free at 0 s", "Read store lags" = "3 s", "Read at", "Lands" = "exactly 3 s later". Strip "Changes asked for", items "1 s: book 2", "6 s: free 1". Dials `writeSeats` "Write store" and `readSeats` "Read store" (0 to 40).
- Answer: `writeSeats` = start plus accepted deltas with `atS <= readAtS`; `readSeats` = start plus accepted deltas with `atS + lagS <= readAtS`.
- Example: start 10, lag 3, at 1 s -2, 4 s -3, 6 s +1, read at 7 s: write 6, read 5.
- Seed: start, lag, changes, read time. The two stores differ except in the boundary group. Level 1: one change is refused.
- Boundary: a change lands exactly at the read time (`boundary-lands-now`). Tempting: the read store shows the latest value (`trap-read-latest`).

## S07

### `replay-state` (order; K1223 to K1225)
- Decide: the state after each event that is replayed.
- Ask: "Rebuild the count: give its value after each event you replay."
- Case: `start`, `snapshot` null or `{after: k, value}`, `events` `[{kind: "book"|"free"|"undo", n, of}]` (3 to 6). `undo` appends the reverse of event number `of`; the original still replays.
- View: facts "Seats at start" and "Snapshot" = "after event 2: 15" or "none". Strip "Stream, oldest first", items "1: book 3", "4: undo 2". Tiles `v<number>` with label the number, 3 to 8, holding every right value plus values a wrong replay would give. `repeat: true`.
- Answer: the list of values, starting after the snapshot (or from `start`), one per replayed event. Values stay at 0 or more.
- Example: start 20; book 3, book 2, free 1, undo 2; no snapshot: v17, v15, v16, v18. With a snapshot after event 2 (15): v16, v18.
- Seed: start, events, snapshot. Level 1: a snapshot and an undo of an event from before it.
- Boundary: a snapshot just before the last event, so one value (`boundary-last-only`). Tempting: skipping the undone event as if it never happened (`trap-erase`).

### `append-check` (order; K1226)
- Decide: what the store does with each append.
- Ask: "One tile per append, in order: what does the store do?"
- Case: `version`, `appends` `[{writer, read}]` (3 to 5, in arrival order).
- View: fact "Stream is at" = "version 4". Strip "Appends, as they arrive", items "A: read v4". Tiles `appended` "Appended", `rejected` "Rejected", `replaced` "Replaces last". `repeat: true`.
- Answer: `appended` if `read` equals the current version (which then goes up by 1), else `rejected`.
- Example: version 4; A read 4, B read 4, C read 5: appended, rejected, appended.
- Seed: version (1 to 40), read versions. At least one of each outcome, except the boundary group. Level 1: five appends with two that read after an earlier success.
- Boundary: a writer that read after another's append is accepted (`boundary-fresh-read`). Tempting: the second writer of the same version also goes in (`trap-last-write`).

## S08

### `warm-or-cold` (sort; K1227, K1228)
- Decide: for each request, a new copy, a reused one, or throttled.
- Ask: "Sort each request by what the platform does with it."
- Case: `limit` (1 to 3), `durationS`, `arrivals` (5 to 8 different whole seconds, rising). A copy done at 4 s is free at 4 s.
- View: facts "Each runs" = "4 s", "Limit" = "2 copies", "At start" = "none running", "Idle copies" = "stay, this run", "Done at 4 s" = "free at 4 s". Bins `cold` "New copy (cold)", `warm` "Reused (warm)", `throttled` "Throttled". Items "At 0 s".
- Answer: walk in time order: a free copy gives `warm`; else fewer copies than `limit` gives `cold`; else `throttled` (it occupies nothing).
- Example: limit 2, 4 s, arrivals 0, 1, 2, 4, 5, 9: cold, cold, throttled, warm, warm, warm.
- Seed: limit, duration, arrivals. Level 1: at least one throttled request and one that arrives exactly when a copy ends.
- Boundary: arrival exactly when a copy ends (`boundary-just-free`). Tempting: a throttled request keeps a copy busy, or every request is cold (`trap-all-cold`).

### `function-bill` (dial; K1229; K1230 is on the card only)
- Decide: how much run time is billed and what the month costs.
- Ask: "Set the billed GB-seconds and the month's bill."
- Case: `millions` (requests: 0, 1, 2, 3, 4, 5, 8, 10), `ms` (100, 200, 300, 500), `memoryMb` (512, 1024, 2048), `centsPerThousandGbS` (1 or 2), `centsPerMillion` (20); `board.start`.
- View: facts "Requests", "Each runs", "Memory" = "512 MB (0.5 GB)", "1000 GB-s cost", "1M requests cost" = "20 cents", "Free allowance" = "none". The prices are game prices. Dials `gbThousands` "GB-s, thousands" (0 to 10000, step 50) and `cents` "Bill, cents" (0 to 30000, step 10).
- Answer: `gbThousands = millions * ms * memoryMb / 1024` (integer); `cents = gbThousands * centsPerThousandGbS + millions * centsPerMillion`.
- Example: 4 million, 200 ms, 512 MB, 2 and 20: 400 and 880.
- Seed: all five. Level 1: memory is never 1024.
- Boundary: no requests, so both are 0 (`boundary-quiet-month`; `start` not 0). Tempting: leaving memory out (`trap-no-memory`).

## Lead's additions (binding)
- `read-lag`: the board must say that a change below 0 is refused. Add the fact "Below 0 seats" = "refused" to every case, and say in the note of the level 1 case what it tests.
- `read-lag` and `warm-or-cold`: the exact-moment rule ("lands exactly 3 s later", "free at 4 s") is on the board in every case, not only in the boundary case.
- `name-to-instance`: if the trace template cannot visit "Caller" twice, change the drawing in the smallest way and keep the four rules.
- Split: writer a has S01 to S04, writer b has S05 to S08.
