# Build Under Load: model extensions

Written by lead C. The base model is `data/contract.md` section 6 (rules K7 to K12, model `base`). This file adds one small model per Build Under Load station. Every model is a simplified steady-state model: averages only, no queueing delay, independent failures, load split evenly unless said. Every number in a scenario is example data. Players see "Simplified model" on every screen and ruling.

## Shapes

- A case: `{ id, tag: <family>, rules, synthetic: true, ask, scenario: { model: <kind>, … , targets }, build }`. The gold `rush-hour` cases have no `scenario.model`; that means `base`.
- `solve(case)`: for `base`, the flat fields of `data/expected/rush-hour.json`. For every other kind: `{ values: {name: value}, checks: {name: boolean}, pass }`. `pass` is true when every check is true.
- `report(case, build)`: for every kind, base included, `{ values, checks: [{ id, ok, actual, limit, op, rule }], pass }`, with `op` `"<="` or `">="` and checks in the order listed below. The screen and the ruling read this.
- Arithmetic is exact (fractions). Counts and costs are integers. Other values are decimal strings in plain notation: exact when the decimal ends within 30 places, otherwise rounded half up to 6 places. Checks always compare the exact fractions, never the rounded string.
- `ceil`, `min`, `max` as usual. A build count is an integer of 0 or more. A toggle is `true` or `false`.

## Rules (source `systems-metro-model`, boundary `simplified`)

| Id | Rule |
|---|---|
| K1301 | When one server fails, the others must still carry the load. Count the capacity left after losing the biggest server. |
| K1302 | Connections in use equal requests per second times the seconds each request holds a connection. |
| K1303 | Open connections equal application servers times the pool size of each. The database has one limit for all of them. |
| K1304 | Every copy of a database applies every write; reads are split between copies. One copy's load is all writes plus its share of reads. |
| K1305 | Ordinary keys spread evenly over shards; one hot key stays on one shard. Splitting it into parts divides its writes, but each read must visit every part. |
| K1306 | During a burst the backlog grows by arrivals minus work done, each second. The queue must hold the whole backlog. |
| K1307 | After the burst, the backlog drains at the workers' rate minus the normal arrivals. Without spare rate it never drains. |
| K1308 | Copies are spread evenly over zones. Losing the fullest zone leaves the copies in the other zones, and they must carry the load. |
| K1309 | A server that reports to the shared counter once every N requests cuts the counter's load by N, but can let N minus 1 requests through uncounted. |
| K1310 | Fan-out: deliveries equal events times receivers per event. |
| K1311 | Order is kept inside a partition by giving it one worker. Workers beyond the number of partitions do nothing. |
| K1312 | Things that must be held (connections, stored messages, an index) need nodes equal to the amount held divided by what one node holds, rounded up. |
| K1313 | A queue that delivers at least once repeats some deliveries. Repeats reach the user unless each delivery is checked against a record of what was sent. |
| K1314 | Data is lost only when every copy is lost: chance of keeping it is 1 minus one copy's loss chance to the power of the copies. Storage used is data times copies. |
| K1315 | The edge serves the hits; the origin serves only the misses. Bandwidth is viewers times bitrate. |
| K1316 | Mean time to the reader is the hit ratio times the near time plus the miss ratio times the far time. |
| K1317 | Autocomplete sends one request per keystroke, not one per search. |
| K1318 | Merging at read time saves fan-out writes, but each read must fetch more lists and takes longer. |
| K1319 | A scenario passes only if every target it sets holds. Cost is the sum of each part's count times its unit cost. |

K9, K10 and K11 are reused where the same rule decides.

## Models

Field names are exact. `S` is the scenario, `T` is `S.targets`, `B` is the build. Each check line reads: id: actual op limit (rule).

### fleet, family `rush-fleet`, station L03-S09
Trade-off: big servers cost less per request, but losing one takes more away.
- S: `requestsPerSecond`, `small {capacityRps, unitCost}`, `large {capacityRps, unitCost}`; T: `budget`. B: `small`, `large` (counts).
- values: `capacityRps` = Σ count × capacity; `afterLossRps` = `capacityRps` − capacity of the biggest kind present (0 when the fleet is empty); `cost`.
- checks: `capacity`: capacityRps >= requestsPerSecond (K10); `oneDown`: afterLossRps >= requestsPerSecond (K1301); `budget`: cost <= budget (K1319).

### pool, family `rush-pool`, station L05-S09
Trade-off: a small pool makes requests wait; pools that are too big together pass the database's limit.
- S: `requestsPerSecond`, `app {capacityRps, unitCost}`, `holdMs`, `db {maxConnections}`; T: `budget`. B: `appServers`, `poolSize`.
- values: `connectionsNeeded` = ceil(requestsPerSecond × holdMs ÷ 1000); `openConnections` = appServers × poolSize; `appCapacityRps`; `cost` = appServers × unitCost.
- checks: `capacity`: appCapacityRps >= requestsPerSecond (K10); `noWait`: openConnections >= connectionsNeeded (K1302); `dbLimit`: openConnections <= maxConnections (K1303); `budget` (K1319).

### shards, family `rush-shards`, station L06-S09
Trade-off: splitting the hot key spreads its writes and slows its reads.
- S: `ordinaryRps`, `hot {readsPerSecond, writesPerSecond}`, `shard {capacityRps, unitCost}`, `readMs`, `gatherMs`; T: `hotReadMs`, `budget`. B: `shards` (min 1), `hotParts` (min 1).
- values: `hottestShardRps` = ordinaryRps ÷ shards + ceil(hotParts ÷ shards) × (writes ÷ hotParts + reads); `hotReadMs` = readMs + (hotParts − 1) × gatherMs; `cost` = shards × unitCost.
- checks: `shardLoad`: hottestShardRps <= shard.capacityRps (K1305); `latency`: hotReadMs <= T.hotReadMs (K1305); `budget` (K1319).

### burst, family `rush-burst`, station L07-S09
Trade-off: a bigger queue takes the burst, but only more workers drain it in time.
- S: `normalRps`, `burstRps`, `burstSeconds`, `worker {rps, unitCost}`, `queue {blockSize, unitCost}`; T: `drainSeconds`, `budget`. B: `workers`, `queueBlocks`.
- values: `workRps` = workers × rps; `backlog` = max(0, (burstRps − workRps) × burstSeconds); `queueHolds` = queueBlocks × blockSize; `drainSeconds` = 0 when backlog is 0, else backlog ÷ (workRps − normalRps) when workRps > normalRps, else the string `"never"`; `cost`.
- checks: `keepsUp`: workRps >= normalRps (K10); `queueFits`: backlog <= queueHolds (K1306); `drain`: drainSeconds <= T.drainSeconds (K1307), false for `"never"`; `budget` (K1319).

### zones, family `rush-zones`, station L09-S09
Trade-off: more zones need fewer spare copies, but each zone costs.
- S: `requestsPerSecond`, `app {capacityRps, unitCost}`, `db {capacityRps, unitCost}`, `zone {unitCost}`; T: `budget`. B: `zones` (min 1), `appServers`, `dbCopies`.
- values: `appLeft` = appServers − ceil(appServers ÷ zones); `dbLeft` the same for dbCopies; `appLeftRps`, `dbLeftRps` = left × capacity; `cost` (parts plus zones × zone.unitCost).
- checks: `appZoneDown`: appLeftRps >= requestsPerSecond (K1308); `dbZoneDown`: dbLeftRps >= requestsPerSecond (K1308); `budget` (K1319). All database copies serve reads.

### shortener, family `rush-shortener`, station L13-S01
Trade-off: copies and a cache spread the redirects; nothing here spreads the writes.
- S: `readsPerSecond`, `writesPerSecond`, `app {capacityRps, latencyMs, unitCost}`, `db {capacityRps, latencyMs, unitCost}`, `cache {hitRatio, latencyMs, unitCost}`; T: `redirectMs`, `budget`. B: `appServers`, `dbCopies`, `cache` (toggle).
- h = hitRatio with the cache, else 0. values: `dbReadRps` = reads × (1 − h); `dbNodeRps` = writes + dbReadRps ÷ dbCopies (with 0 copies: writes + dbReadRps); `redirectMs` = app.latencyMs + h × cache.latencyMs + (1 − h) × db.latencyMs; `cost`.
- checks: `appCapacity`: appServers × app.capacityRps >= reads + writes (K10); `dbLoad`: dbNodeRps <= db.capacityRps (K1304), false with 0 copies; `latency`: redirectMs <= T.redirectMs (K11); `budget` (K1319).

### limiter, family `rush-limiter`, station L13-S02
Trade-off: reporting in batches saves the shared counter and time, and lets more requests slip over the limit.
- S: `requestsPerSecond`, `limiter {capacityRps, latencyMs, unitCost}`, `store {capacityRps, latencyMs, unitCost}`; T: `addedMs`, `overshoot`, `budget`. B: `servers`, `storeNodes`, `batch` (min 1).
- values: `storeRps` = requestsPerSecond ÷ batch; `overshoot` = servers × (batch − 1); `addedMs` = limiter.latencyMs + store.latencyMs ÷ batch; `cost`.
- checks: `serverCapacity`: servers × capacity >= requestsPerSecond (K10); `storeCapacity`: storeNodes × capacity >= storeRps (K10); `latency`: addedMs <= T.addedMs (K1309); `overshoot`: overshoot <= T.overshoot (K1309); `budget` (K1319).

### feed, family `rush-feed`, station L13-S03
Trade-off: copy a star's post to every follower when it is written, or merge it when a feed is read.
- S: `ordinary {postsPerSecond, followers}`, `star {postsPerSecond, followers}`, `feedReadsPerSecond`, `starsFollowed`, `worker {writesPerSecond, unitCost}`, `store {capacityRps, unitCost}`, `readMs`, `mergeMs`; T: `feedMs`, `budget`. B: `workers`, `storeNodes`, `mergeStars` (toggle).
- values: `feedWritesPerSecond` = ordinary posts × followers + (mergeStars ? 0 : star posts × followers); `storeRps` = feedWritesPerSecond + feedReadsPerSecond × (1 + (mergeStars ? starsFollowed : 0)); `feedMs` = readMs + (mergeStars ? mergeMs : 0); `cost`.
- checks: `workers`: workers × writesPerSecond >= feedWritesPerSecond (K1310); `store`: storeNodes × capacityRps >= storeRps (K10); `latency`: feedMs <= T.feedMs (K1318); `budget` (K1319).

### chat, family `rush-chat`, station L13-S04
Trade-off: order needs one worker per partition, so more workers help only with more partitions.
- S: `connections`, `messagesPerSecond`, `gateway {connections, unitCost}`, `partition {unitCost}`, `worker {messagesPerSecond, unitCost}`, `offlineShare`, `keepSeconds`, `store {messages, unitCost}`; T: `budget`. B: `gateways`, `partitions`, `workers`, `storeNodes`.
- values: `activeWorkers` = min(workers, partitions); `deliveryRps` = activeWorkers × worker.messagesPerSecond; `heldMessages` = messagesPerSecond × offlineShare × keepSeconds; `cost`.
- checks: `connections`: gateways × gateway.connections >= S.connections (K1312); `delivery`: deliveryRps >= messagesPerSecond (K1311); `offline`: storeNodes × store.messages >= heldMessages (K1312); `budget` (K1319).

### notify, family `rush-notify`, station L13-S05
Trade-off: checking each notice stops repeats, and takes worker time.
- S: `eventsPerSecond`, `receivers`, `repeatShare`, `sendMs`, `checkMs`, `worker {slots, unitCost}`, `record {capacityRps, unitCost}`; T: `repeatsPerSecond`, `budget`. B: `workers`, `recordNodes`.
- checked = recordNodes > 0. values: `noticesPerSecond` = eventsPerSecond × receivers; `attemptsPerSecond` = noticesPerSecond × (1 + repeatShare); `workerRps` = slots × 1000 ÷ (sendMs + (checked ? checkMs : 0)); `repeatsPerSecond` = checked ? 0 : noticesPerSecond × repeatShare; `cost`.
- checks: `workers`: workers × workerRps >= attemptsPerSecond (K1310); `record`: recordNodes × capacityRps >= attemptsPerSecond when checked (K10); when not checked it is true, with actual 0 and limit 0; `repeats`: repeatsPerSecond <= T.repeatsPerSecond (K1313); `budget` (K1319).

### files, family `rush-files`, station L13-S06
Trade-off: each copy makes loss less likely and is paid for in full; the edge brings files near the reader.
- S: `storedTB`, `copyLoss`, `storage {unitCost}` (per TB and copy), `downloadGbps`, `origin {gbps, latencyMs, unitCost}`, `edge {hitRatio, latencyMs, unitCost}`; T: `keepChance`, `readMs`, `budget`. B: `copies`, `originServers`, `edge` (toggle).
- h = edge.hitRatio with the edge, else 0. values: `totalTB` = storedTB × copies; `keepChance` = 1 − copyLoss^copies (0 copies: 0); `originGbps` = downloadGbps × (1 − h); `readMs` = h × edge.latencyMs + (1 − h) × origin.latencyMs; `cost` = totalTB × storage.unitCost + originServers × unitCost + (edge ? edge.unitCost : 0).
- checks: `keep`: keepChance >= T.keepChance (K1314); `origin`: originServers × origin.gbps >= originGbps (K1315); `latency`: readMs <= T.readMs (K1316); `budget` (K1319).

### complete, family `rush-complete`, station L13-S07
Trade-off: more shards fit the index and share the load, but every shard must be up, so each needs copies.
- S: `searchesPerSecond`, `keystrokes`, `indexGB`, `appMs`, `node {memoryGB, capacityRps, latencyMs, availability, unitCost}`, `cache {hitRatio, latencyMs, unitCost}`; T: `answerMs`, `availability`, `budget`. B: `shards` (min 1), `copies` (min 1), `cache` (toggle).
- h as above. values: `requestsPerSecond` = searches × keystrokes; `indexRps` = requestsPerSecond × (1 − h); `shardGB` = indexGB ÷ shards; `nodeRps` = indexRps ÷ (shards × copies); `answerMs` = appMs + h × cache.latencyMs + (1 − h) × node.latencyMs; `availability` = (1 − (1 − node.availability)^copies)^shards; `cost` = shards × copies × node.unitCost + cache.
- checks: `memory`: shardGB <= node.memoryGB (K1312); `load`: nodeRps <= node.capacityRps (K1317); `latency`: answerMs <= T.answerMs (K11); `availability`: availability >= T.availability (K7); `budget` (K1319).

### video, family `rush-video`, station L13-S08
Trade-off: a middle cache costs money and saves origin servers.
- S: `viewers`, `bitrateMbps`, `edge {gbps, hitRatio, latencyMs, unitCost}`, `shield {hitRatio, latencyMs, unitCost}`, `origin {gbps, latencyMs, unitCost}`; T: `segmentMs`, `budget`. B: `edgeSites`, `shield` (toggle), `originServers`.
- h = edge.hitRatio when edgeSites > 0, else 0; m = shield.hitRatio with the shield, else 0. values: `demandGbps` = viewers × bitrateMbps ÷ 1000; `originGbps` = demandGbps × (1 − h) × (1 − m); `segmentMs` = h × edge.latencyMs + (1 − h) × (m × shield.latencyMs + (1 − m) × origin.latencyMs); `cost`.
- checks: `edge`: edgeSites × edge.gbps >= demandGbps (K1315); `origin`: originServers × origin.gbps >= originGbps (K1315); `latency`: segmentMs <= T.segmentMs (K1316); `budget` (K1319).

## Base model in `report`
Checks, in order: `capacity`, split in two for the player: `appCapacity` (appServers >= appServersNeeded, K10) and `dbCapacity` (dbNodes >= dbNodesNeeded, K10); `latency` (K11); `availability` (K7, K8: rule `K8`); `budget` (K12). `pass` equals the gold `pass`.
