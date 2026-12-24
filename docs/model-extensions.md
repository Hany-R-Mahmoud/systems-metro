# Build Under Load: model extensions

Written by lead C. The base model is `data/contract.md` section 6 (rules K7 to K12, model `base`). This file adds one small model per Build Under Load station. Every model is a simplified steady-state model: averages only, no queueing delay, independent failures, load split evenly unless said. Every number in a scenario is example data. Players see "Simplified model" on every screen and ruling.

## Shapes

- A case: `{ id, tag: <family>, rules, synthetic: true, ask, scenario: { model: <kind>, … , targets }, build }`. The gold `rush-hour` cases have no `scenario.model`; that means `base`.
- `solve(case)`: for `base`, the flat fields of `data/expected/rush-hour.json`. For every other kind: `{ values: {name: value}, checks: {name: boolean}, pass }`. `pass` is true when every check is true.
- `report(case, build)`: for every kind, base included, `{ values, checks: [{ id, ok, actual, limit, op, rule }], pass }`, with `op` `"<="` or `">="` and checks in the order listed below. The screen and the ruling read this.
- `judge(case, answer)`: `{ correct, failed, report }`; `failed` holds the checks of `report` that are not ok.
- Arithmetic is exact (fractions). Scenario inputs that are not integers are strings. **Every number in `values`, `actual` and `limit` is a decimal string in plain notation, counts and costs included.** Only the gold `solve` of the base model keeps integers.
- A decimal that ends is written exactly, however long. One that never ends is cut to 12 places: half up in `values` and `limit`; in `actual`, down for `>=` checks and up for `<=` checks, so a failed check never reads as met. Checks always compare the exact fractions.
- `cost` is, for every model, the sum over the build of count × `unitCost` of that part; a toggle counts once when on. Each model names the part of each build field. Fields without a part cost nothing.
- For `report` of the base model, `values` holds the gold fields without the `*Ok` flags and `pass`.
- `ceil`, `min`, `max` as usual. A build count is an integer of 0 or more. A toggle is `true` or `false`.

## Rules (source `systems-metro-model`, boundary `simplified`)

| Id | Rule |
|---|---|
| K1301 | When one server fails, the others must still carry the load. Count the capacity left after losing the biggest server. |
| K1302 | Average connections in use equal requests per second times the seconds each request holds a connection. Add a spare share for bursts. |
| K1303 | Open connections equal application servers times the pool size of each. The database has one limit for all of them. |
| K1304 | Every copy of a database applies every write; reads are split between copies. One copy's load is all writes plus its share of reads. The model counts a write as much work as a read. |
| K1305 | Ordinary keys spread evenly over shards; one hot key stays on one shard. Splitting it into parts divides its writes, but each read must visit every part, and each extra part adds merge time. The model places the parts on shards in turn. |
| K1306 | During a burst the backlog grows by arrivals minus work done, each second. The queue must hold the whole backlog. |
| K1307 | After the burst, the backlog drains at the workers' rate minus the normal arrivals. Without spare rate it never drains. |
| K1308 | When the fullest zone is lost, the copies in the other zones must carry the load. Copies are spread evenly over zones. The model treats every request to the data as a read. |
| K1309 | A server that reports to the shared counter once every N requests cuts the counter's load by N, but can let N minus 1 requests through uncounted. Only the reporting request waits, so the average wait is divided by N too. Each user's counter lives on one store node, and users spread evenly over the nodes. |
| K1310 | Fan-out: deliveries equal events times receivers per event. |
| K1311 | To keep messages in order, each partition is read by one worker at a time. Workers beyond the number of partitions sit idle. |
| K1312 | Things that must be held (connections, stored messages, an index) need nodes equal to the amount held divided by what one node holds, rounded up. |
| K1313 | A queue that delivers at least once repeats some deliveries. Checking a record of what was already sent stops those repeats. The model leaves out two ways a repeat still happens: a crash, or a second delivery, between sending and recording. It counts a check and its record as one request. |
| K1314 | Data is lost only when every copy is lost: multiply one copy's loss chance by itself once per copy, and take that from 1. Assumes copies fail independently and are not repaired during the year. Storage used is data times copies. |
| K1315 | Readers are served through the edge, so the edge carries all of the traffic; the origin supplies only the misses. Bandwidth is viewers times bitrate. |
| K1316 | Mean time to the reader is the hit ratio times the near time plus the miss ratio times the far time. |
| K1317 | In this model autocomplete sends one request per keystroke, not one per search. Real clients often wait for a pause in typing and send fewer. |
| K1318 | Merging at read time saves fan-out writes, but each read must fetch more lists and takes longer. |
| K1319 | Cost is the sum of each part's count times its unit cost. A scenario passes only if every target it sets holds. |
| K1320 | Every prefix can be answered only while each shard has a copy up: the index is split by prefix, so each request goes to one shard. The model does not check that the copies left can carry the shard's load. |
| K1321 | Nodes needed equals the load on that kind of node divided by what one node can take, rounded up. The model splits the load evenly and adds no spare node. |
| K1322 | Mean answer time equals the app's time plus the hit ratio times the cache's time plus the miss ratio times the index's time. The model does not charge a miss the cache lookup, and it leaves out waiting in queues. |
| K1323 | Reading a split hot key takes one read plus merge time for every part after the first. The model reads all parts side by side and leaves out waiting in queues. |
| K1324 | Average added time equals the server's own check plus the counter's time divided by N, since only one request in N waits for the counter. The model leaves out waiting in queues. |

K9 and K11 are reused where the same rule decides. K1321 stands in for K10, whose second sentence is about a database that only serves reads.

## Models

Field names are exact. `S` is the scenario, `T` is `S.targets`, `B` is the build. Each check line reads: id: actual op limit (rule).

### fleet, family `rush-fleet`, station L03-S09
Trade-off: big servers cost less per request, but losing one takes more away.
- S: `requestsPerSecond`, `small {capacityRps, unitCost}`, `large {capacityRps, unitCost}`; T: `budget`. B: `small` (S.small), `large` (S.large). `capacity` can't fail without `oneDown`.
- values: `capacityRps` = Σ count × capacity; `afterLossRps` = `capacityRps` − capacity of the biggest kind present (0 when the fleet is empty); `cost`.
- checks: `capacity`: capacityRps >= requestsPerSecond (K1321); `oneDown`: afterLossRps >= requestsPerSecond (K1301); `budget`: cost <= budget (K1319).

### pool, family `rush-pool`, station L05-S09
Trade-off: a small pool makes requests wait; pools that are too big together pass the database's limit.
- S: `requestsPerSecond`, `app {capacityRps, unitCost}`, `holdMs`, `spareShare`, `db {maxConnections}`; T: `budget`. B: `appServers` (S.app), `poolSize` (no cost).
- values: `connectionsNeeded` = ceil(requestsPerSecond × holdMs ÷ 1000 × (1 + spareShare)); `openConnections` = appServers × poolSize; `appCapacityRps`; `cost`.
- checks: `capacity`: appCapacityRps >= requestsPerSecond (K1321); `enough`: openConnections >= connectionsNeeded (K1302); `dbLimit`: openConnections <= maxConnections (K1303); `budget` (K1319).

### shards, family `rush-shards`, station L06-S09
Trade-off: splitting the hot key spreads its writes and slows its reads.
- S: `ordinaryRps`, `hot {readsPerSecond, writesPerSecond}`, `shard {capacityRps, unitCost}`, `readMs`, `gatherMs`; T: `hotReadMs`, `budget`. B: `shards` (min 1, S.shard), `hotParts` (min 1, no cost).
- values: `hottestShardRps` = ordinaryRps ÷ shards + ceil(hotParts ÷ shards) × (hot.writesPerSecond ÷ hotParts + hot.readsPerSecond); `hotReadMs` = readMs + (hotParts − 1) × gatherMs; `cost`.
- checks: `shardLoad`: hottestShardRps <= shard.capacityRps (K1305); `latency`: hotReadMs <= T.hotReadMs (K1323); `budget` (K1319).

### burst, family `rush-burst`, station L07-S09
Trade-off: a bigger queue takes the burst, but only more workers drain it in time.
- S: `normalRps`, `burstRps` (all arrivals during the burst, not extra), `burstSeconds`, `worker {rps, unitCost}`, `queue {blockSize, unitCost}`; T: `drainSeconds`, `budget`. B: `workers` (S.worker), `queueBlocks` (S.queue).
- values: `workRps` = workers × rps; `backlog` = max(0, (burstRps − workRps) × burstSeconds); `queueHolds` = queueBlocks × blockSize; `drainSeconds` = 0 when backlog is 0, else backlog ÷ (workRps − normalRps) when workRps > normalRps, else the string `"never"`; `cost`.
- checks: `keepsUp`: workRps >= normalRps (K1321); `queueFits`: backlog <= queueHolds (K1306); `drain`: drainSeconds <= T.drainSeconds (K1307), false for `"never"`; `budget` (K1319).

### zones, family `rush-zones`, station L09-S09
Trade-off: more zones need fewer spare copies, but each zone costs.
- S: `requestsPerSecond`, `app {capacityRps, unitCost}`, `db {capacityRps, unitCost}`, `zone {unitCost}`; T: `budget`. B: `zones` (min 1, S.zone), `appServers` (S.app), `dbCopies` (S.db).
- values: `appLeft` = appServers − ceil(appServers ÷ zones); `dbLeft` the same for dbCopies; `appLeftRps`, `dbLeftRps` = left × capacity; `cost`.
- checks: `appZoneDown`: appLeftRps >= requestsPerSecond (K1308); `dbZoneDown`: dbLeftRps >= requestsPerSecond (K1308); `budget` (K1319). All database copies serve reads.

### shortener, family `rush-shortener`, station L13-S01
Trade-off: copies and a cache spread the redirects; nothing here spreads the writes.
- S: `readsPerSecond`, `writesPerSecond`, `app {capacityRps, latencyMs, unitCost}`, `db {capacityRps, latencyMs, unitCost}`, `cache {hitRatio, latencyMs, unitCost}`; T: `redirectMs`, `budget`. B: `appServers` (S.app), `dbCopies` (S.db), `cache` (toggle, S.cache).
- h = hitRatio with the cache, else 0. values: `dbReadRps` = readsPerSecond × (1 − h); `dbNodeRps` = writesPerSecond + dbReadRps ÷ dbCopies (with 0 copies: writesPerSecond + dbReadRps); `redirectMs` = app.latencyMs + h × cache.latencyMs + (1 − h) × db.latencyMs; `cost`.
- checks: `appCapacity`: appServers × app.capacityRps >= readsPerSecond + writesPerSecond (K1321); `dbLoad`: dbNodeRps <= db.capacityRps (K1304), false with 0 copies; `latency`: redirectMs <= T.redirectMs (K11); `budget` (K1319).

### limiter, family `rush-limiter`, station L13-S02
Trade-off: reporting in batches saves the shared counter and time, and lets more requests slip over the limit.
- S: `requestsPerSecond`, `limiter {capacityRps, latencyMs, unitCost}`, `store {capacityRps, latencyMs, unitCost}`; T: `addedMs`, `overshoot`, `budget`. B: `servers` (S.limiter), `storeNodes` (S.store), `batch` (min 1, no cost).
- values: `storeRps` = requestsPerSecond ÷ batch; `overshoot` = servers × (batch − 1); `addedMs` = limiter.latencyMs + store.latencyMs ÷ batch; `cost`.
- checks: `serverCapacity`: servers × capacity >= requestsPerSecond (K1321); `storeCapacity`: storeNodes × capacity >= storeRps (K1321); `latency`: addedMs <= T.addedMs (K1324); `overshoot`: overshoot <= T.overshoot (K1309); `budget` (K1319).

### feed, family `rush-feed`, station L13-S03
Trade-off: copy a star's post to every follower when it is written, or merge it when a feed is read.
- S: `ordinary {postsPerSecond, followers}`, `star {postsPerSecond, followers}`, `feedReadsPerSecond`, `starsFollowed`, `worker {writesPerSecond, unitCost}`, `store {capacityRps, unitCost}`, `readMs`, `mergeMs`; T: `feedMs`, `budget`. B: `workers` (S.worker), `storeNodes` (S.store), `mergeStars` (toggle, no cost).
- values: `feedWritesPerSecond` = ordinary.postsPerSecond × ordinary.followers + (mergeStars ? 0 : star.postsPerSecond × star.followers); `storeRps` = feedWritesPerSecond + feedReadsPerSecond × (1 + (mergeStars ? starsFollowed : 0)); `feedMs` = readMs + (mergeStars ? mergeMs : 0); `cost`.
- checks: `workers`: workers × writesPerSecond >= feedWritesPerSecond (K1310); `store`: storeNodes × capacityRps >= storeRps (K1321); `latency`: feedMs <= T.feedMs (K1318); `budget` (K1319).

### chat, family `rush-chat`, station L13-S04
Trade-off: order allows one worker per partition, so more workers help only with more partitions, and both cost.
- S: `connections`, `messagesPerSecond`, `gateway {connections, unitCost}`, `partition {unitCost}`, `worker {messagesPerSecond, unitCost}`, `offlineShare`, `keepSeconds`, `store {messages, unitCost}`; T: `budget`. B: `gateways` (S.gateway), `partitions` (min 1, S.partition), `workers` (S.worker), `storeNodes` (S.store).
- values: `activeWorkers` = min(workers, partitions); `deliveryRps` = activeWorkers × worker.messagesPerSecond; `heldMessages` = messagesPerSecond × offlineShare × keepSeconds; `cost`.
- checks: `connections`: gateways × gateway.connections >= S.connections (K1312); `delivery`: deliveryRps >= messagesPerSecond (K1311); `offline`: storeNodes × store.messages >= heldMessages (K1312); `budget` (K1319).

### notify, family `rush-notify`, station L13-S05
Trade-off: checking each notice stops repeats and saves sending them, but takes worker time and record nodes.
- S: `eventsPerSecond`, `receivers`, `repeatShare`, `sendMs`, `checkMs`, `worker {slots, unitCost}`, `record {capacityRps, unitCost}`; T: `repeatsPerSecond`, `budget`. B: `workers` (S.worker), `recordNodes` (S.record).
- checked = recordNodes > 0. values: `noticesPerSecond` = eventsPerSecond × receivers; `attemptsPerSecond` = noticesPerSecond × (1 + repeatShare); `workMs` (work arriving each second) = checked ? attemptsPerSecond × checkMs + noticesPerSecond × sendMs : attemptsPerSecond × sendMs; `workerMs` = workers × slots × 1000; `repeatsPerSecond` = checked ? 0 : noticesPerSecond × repeatShare; `cost`.
- checks: `workers`: workerMs >= workMs (K1134); `record`: recordNodes × capacityRps >= attemptsPerSecond when checked (K1321); when not checked it is true, with actual 0 and limit 0; `repeats`: repeatsPerSecond <= T.repeatsPerSecond (K1313); `budget` (K1319).

### files, family `rush-files`, station L13-S06
Trade-off: each copy makes loss less likely and is paid for in full; the edge brings files near the reader.
- S: `storedTB`, `copyLoss`, `storage {unitCost}` (per TB and copy), `downloadGbps`, `origin {gbps, latencyMs, unitCost}`, `edge {hitRatio, latencyMs, unitCost}`; T: `keepChance`, `readMs`, `budget`. B: `copies` (S.storage, counted per stored TB), `originServers` (S.origin), `edge` (toggle, S.edge).
- h = edge.hitRatio with the edge, else 0. values: `totalTB` = storedTB × copies; `keepChance` = 1 − copyLoss^copies (0 copies: 0); `originGbps` = downloadGbps × (1 − h); `readMs` = h × edge.latencyMs + (1 − h) × origin.latencyMs; `cost` = totalTB × storage.unitCost + originServers × unitCost + (edge ? edge.unitCost : 0).
- checks: `keep`: keepChance >= T.keepChance (K1314); `origin`: originServers × origin.gbps >= originGbps (K1315); `latency`: readMs <= T.readMs (K1316); `budget` (K1319).

### complete, family `rush-complete`, station L13-S07
Trade-off: more shards fit the index and share the load, but every shard must be up, so each needs copies.
- S: `searchesPerSecond`, `keystrokes`, `indexGB`, `appMs`, `node {memoryGB, capacityRps, latencyMs, availability, unitCost}`, `cache {hitRatio, latencyMs, unitCost}`; T: `answerMs`, `availability`, `budget`. B: `shards` (min 1), `copies` (min 1), `cache` (toggle, S.cache).
- h as above. values: `requestsPerSecond` = searches × keystrokes; `indexRps` = requestsPerSecond × (1 − h); `shardGB` = indexGB ÷ shards; `nodeRps` = indexRps ÷ (shards × copies); `answerMs` = appMs + h × cache.latencyMs + (1 − h) × node.latencyMs; `availability` = (1 − (1 − node.availability)^copies)^shards; `cost` = shards × copies × node.unitCost + cache.
- checks: `memory`: shardGB <= node.memoryGB (K1312); `load`: nodeRps <= node.capacityRps (K1317); `latency`: answerMs <= T.answerMs (K1322); `availability`: availability >= T.availability (K1320), shown as "every prefix answered"; `budget` (K1319).

### video, family `rush-video`, station L13-S08
Trade-off: a middle cache costs money and saves origin servers.
- S: `viewers`, `bitrateMbps`, `edge {gbps, hitRatio, latencyMs, unitCost}`, `shield {hitRatio, latencyMs, unitCost}`, `origin {gbps, latencyMs, unitCost}`; T: `segmentMs`, `budget`. B: `edgeSites` (S.edge), `shield` (toggle, S.shield), `originServers` (S.origin).
- h = edge.hitRatio when edgeSites > 0, else 0; m = shield.hitRatio with the shield, else 0. values: `demandGbps` = viewers × bitrateMbps ÷ 1000; `originGbps` = demandGbps × (1 − h) × (1 − m); `segmentMs` = h × edge.latencyMs + (1 − h) × (m × shield.latencyMs + (1 − m) × origin.latencyMs); `cost`.
- checks: `edge`: edgeSites × edge.gbps >= demandGbps (K1315); `origin`: originServers × origin.gbps >= originGbps (K1315); `latency`: segmentMs <= T.segmentMs (K1316); `budget` (K1319).

### lanes, family `rush-lanes`, station L01-S10
Trade-off: more connections per visitor load a page in fewer rounds, but every one of them has to be held open.
- S: `pagesPerSecond`, `filesPerPage`, `holdSeconds`, `roundTripMs`, `edge {connections, capacityRps, unitCost}`; T: `pageMs`, `budget`. B: `edgeServers` (S.edge), `lanes` (1 or more, no cost).
- values: `openConnections` = pagesPerSecond × lanes × holdSeconds; `requestsPerSecond` = pagesPerSecond × (filesPerPage + 1); `pageMs` = roundTripMs × (3 + ceil(filesPerPage ÷ lanes)); `cost`.
- checks: `requests`: edgeServers × edge.capacityRps >= requestsPerSecond (K1321); `open`: edgeServers × edge.connections >= openConnections (K1312); `page`: pageMs <= T.pageMs (K133); `budget` (K1319).

### poll, family `rush-poll`, station L02-S10
Trade-off: asking often brings news sooner but costs requests; a big page saves requests but takes longer to answer.
- S: `partners`, `changesPerSecond` (per partner), `baseMs`, `itemMs`, `server {capacityRps, unitCost}`; T: `waitSeconds`, `pageMs`, `budget`. B: `servers` (S.server), `pollSeconds` (1 or more, no cost), `pageItems` (1 or more, no cost).
- values: `pagesPerPoll` = max(1, ceil(changesPerSecond × pollSeconds ÷ pageItems)); `requestsPerSecond` = partners × pagesPerPoll ÷ pollSeconds; `pageMs` = baseMs + itemMs × pageItems; `cost`.
- checks: `capacity`: servers × server.capacityRps >= requestsPerSecond (K1321); `wait`: pollSeconds <= T.waitSeconds (K233); `page`: pageMs <= T.pageMs (K234); `budget` (K1319).

### log, family `rush-log`, station L08-S10
Trade-off: more nodes survive more losses but give the leader more copies to send; bigger batches save messages but make the first write wait.
- S: `writesPerSecond`, `roundTripMs`, `saveMs`, `node {messagesPerSecond, unitCost}`; T: `lostNodes`, `commitMs`, `budget`. B: `nodes` (S.node, 1 or more), `batch` (1 or more, no cost).
- values: `majority` = floor(nodes ÷ 2) + 1; `canLose` = nodes − majority; `leaderMessages` = writesPerSecond ÷ batch × (nodes − 1); `commitMs` = (batch − 1) × 1000 ÷ writesPerSecond + saveMs + (roundTripMs when nodes > 1, else 0); `cost`.
- checks: `survives`: canLose >= T.lostNodes (K817); `leader`: leaderMessages <= node.messagesPerSecond (K831); `commit`: commitMs <= T.commitMs (K832); `budget` (K1319).

### traces, family `rush-traces`, station L10-S09
Trade-off: a bigger share keeps more of the rare slow requests, and costs collectors and storage in step.
- S: `requestsPerSecond`, `traceKB`, `daysKept`, `rarePerDay`, `collector {tracesPerSecond, unitCost}`, `store {gigabytes, unitCost}`; T: `rareKept`, `budget`. B: `sharePercent` (no cost), `collectors` (S.collector), `storeNodes` (S.store).
- values: `keptPerSecond` = requestsPerSecond × sharePercent ÷ 100; `storedGB` = keptPerSecond × 86400 × daysKept × traceKB ÷ 1000000; `rareKept` = rarePerDay × sharePercent ÷ 100; `cost`.
- checks: `collect`: collectors × collector.tracesPerSecond >= keptPerSecond (K1321); `store`: storeNodes × store.gigabytes >= storedGB (K1026, one copy); `rare`: rareKept >= T.rareKept (K1030); `budget` (K1319).

### signin, family `rush-signin`, station L11-S10
Trade-off: more hash rounds and shorter tokens protect accounts, and both give the servers more work.
- S: `loginsPerSecond`, `activeUsers`, `hashMs` (per 100 thousand rounds), `refreshMs`, `server {workMs, unitCost}` (milliseconds of work one server does each second); T: `rounds`, `signInMs`, `tokenMinutes`, `budget`. B: `servers` (S.server), `rounds` (thousands, no cost), `tokenMinutes` (1 or more, no cost).
- values: `signInMs` = hashMs × rounds ÷ 100; `refreshesPerSecond` = activeUsers ÷ (tokenMinutes × 60); `workMs` = loginsPerSecond × signInMs + refreshesPerSecond × refreshMs; `cost`.
- checks: `work`: servers × server.workMs >= workMs (K1134); `guess`: rounds >= T.rounds (K1107); `signIn`: signInMs <= T.signInMs (K1107); `stolen`: tokenMinutes <= T.tokenMinutes (K1135); `budget` (K1319).

### calls, family `rush-calls`, station L12-S09
Trade-off: a call the order waits for holds a place on the order servers; a queued call needs a worker instead.
- S: `ordersPerSecond`, `calls`, `ownMs`, `callMs`, `sendMs`, `server {places, unitCost}`, `worker {callsPerSecond, unitCost}`; T: `replyMs`, `budget`. B: `waits` (1 to S.calls, no cost), `servers` (S.server), `workers` (S.worker).
- values: `queued` = calls − waits; `replyMs` = ownMs + waits × callMs + queued × sendMs; `inProgress` = ordersPerSecond × replyMs ÷ 1000; `queuedPerSecond` = ordersPerSecond × queued; `cost`.
- checks: `places`: servers × server.places >= inProgress (K1233); `workers`: workers × worker.callsPerSecond >= queuedPerSecond (K1321); `reply`: replyMs <= T.replyMs (K1211); `budget` (K1319).

## Base model in `report`
Checks, in order: `capacity`, split in two for the player: `appCapacity` (appServers × app.capacityRps >= requestsPerSecond, K10) and `dbCapacity` (dbNodes × db.capacityRps >= dbReadRps, K10); loads, not node counts, so the screen never shows the number of nodes the player must work out; `latency` (K11); `availability` (K7, K8: rule `K8`); `budget` (K12). `pass` equals the gold `pass`.
