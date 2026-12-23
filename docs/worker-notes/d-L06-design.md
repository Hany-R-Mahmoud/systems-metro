# Line 6 (Scale Line): family designs

Written with `content/knowledge/L06.json` and `content/lines/L06/`. L06-S09 is lead C's (amendment 2).

## Stations

| Station | Family | Template | `first` case id |
|---|---|---|---|
| S01 | `scale-plans` | `mark` | `plan-plain-failure` |
| S02 | `commit-path` | `trace` | `path-first-listed-up` |
| S02 | `commit-order` | `order` | `order-async` |
| S03 | `stale-read` | `sort` | `stale-one-write` |
| S03 | `own-write-route` | `mark` | `own-some-behind` |
| S04 | `shard-place` | `sort` | `place-inside-ranges` |
| S04 | `shard-reach` | `mark` | `reach-range-scheme` |
| S05 | `ring-place` | `sort` | `ring-join-plain` |
| S06 | `quorum-pick` | `dial` | `quorum-one-down` |
| S07 | `partition-answer` | `sort` | `cut-majority-store` |
| S07 | `else-cost` | `dial` | `wait-every-copy` |
| S08 | `read-allowed` | `mark` | `allowed-four-models` |

The station files name these `first` ids, so `cases.json` has to use them. `titles.json` changes the S08 goal: the middle guarantees can't be ranked against each other (K628), so "order models from strongest to weakest" would teach a wrong thing.

Cards state the plain rule only and never name a surprise. The board brings the tempting case and the ruling explains it, from the rule's `statement` and `misconception`. S04's card leaves K616 (growing keys) to the board and the ruling.

Common: `tag` equals the family name; `solve` returns `{ answer, rule or rules, ...detail }` with `answer` in the template's shape; `ask` is at most 110 characters; ids are lower case. Keep at most two of `facts` over 3, `strips` over one, `parts` over 3 in any view. `level` is amendment 3's third argument of `generate`.

## scale-plans (S01)

Which setups cope. Rules K601 to K604.

**Inputs.** `nowCap` (req/s of the one machine running now), `load` (peak req/s), `spare` (machines that may fail while the load is still carried: 0 or 1), `noStop` (bool), `sessionInMemory` (bool), `plans`: 4 to 6 of `{ id, kind: "swap" | "add", count, cap }`. `swap` replaces the machine by one bigger one (`count` 1, `cap` > `nowCap`). `add` keeps the size (`cap` = `nowCap`, `count` 2 or more, the total afterwards).

**Rule.** A plan works when `(count - spare) * cap >= load`; not (`noStop` and `swap`); not (`sessionInMemory` and `count > 1`). Never set `noStop` and `sessionInMemory` together: nothing could work.

**View.** `facts`: "Now": "1 machine, {nowCap} req/s"; "Peak load": "{load} req/s"; "Must survive": "a short outage is fine" / "1 machine failing"; "During change": "a stop is fine" / "no stop allowed"; "Logins": "any server serves" / "in one server's memory". `items`: the plans, piece `service`, labels "Swap: 1 × 800", "Add: now 4 × 200". `expect` default: list of plan ids. Ask: "Tap every plan that meets all the needs."

**Worked example.** nowCap 200, load 600, spare 1, noStop false, session false. Plans a swap 1×800, b add 3, c add 4, d swap 1×1600, e add 2, f add 5. a and d carry nothing with one down; b keeps 400; c keeps 600; e keeps 200; f keeps 800. Answer `["c","f"]`.

**Seed varies** nowCap, load, spare, the two flags and the plans. Keep at least one plan that works and one that fails.
**Boundary** (`plan-exact-after-failure`): what is left equals the load (c). **Tempting mistake** (`plan-counts-every-machine`): marking b, or the single big machine, from the full capacity.
**Level 1:** `spare` is 2 (fact "2 machines failing") and `noStop` is true; one plan keeps exactly the load and one falls one machine short.

## commit-path (S02)

The walk of a write until the client hears OK. Rules K605, K606, K607.

**Inputs.** `mode`: `async` or `sync`. `followers`: `["f1","f2","f3"]`, `priority`: the three ids in order, `down`: 0 to 2 ids (never all).

**Rule.** async: `client, leader, client`. sync: S = first id of `priority` not in `down`; `client, leader, S, leader, client`.

**View.** `diagram`: `client`, `leader` (database), `f1` "Follower 1", `f2`, `f3` (replica), tag "down" from the case on a down follower (case field `board.tags`); links client-leader and leader to each follower. `start`: "client". `facts`: "Mode": "asynchronous" / "synchronous, waits for one"; "Priority": "F2, then F3, then F1"; "Down": "F2" or "none". Ask: "Walk the write until the client hears OK. Visit only what the leader waits for."

**Worked example.** sync, priority f2 f3 f1, f2 down: `["client","leader","f3","leader","client"]`.

**Seed varies** mode, priority order and who is down. Fixed set of facts (at least 20 distinct). Draw `sync` about three times in four.
**Boundary** (`path-first-listed-down`): the list's first follower is down. **Tempting mistake** (`path-async-no-wait`): visiting a follower in async mode.
**Level 1:** `mode` is always `sync` and the first listed follower is always down; in about half of the cases the second is down too.

## commit-order (S02)

When the OK arrives compared with what the follower has done. Rules K605, K606, K608.

**Inputs.** `setting`: `async`, `on`, `remote_apply`. Times in ms: `leaderSave` s, `oneWay` n, `followerSave` f, `applyDelay` a, `replyMs` c, `readAfter` q.

**Model** (simplified, say so in the ruling). The leader saves (done at s) and then sends. Follower saved at s+n+f, applied at s+n+f+a. Client gets OK at: async s+c; on s+n+f+n+c; remote_apply s+n+f+a+n+c. A read on the follower is served at OK+q and is new when the apply time is before it. All times differ.

**View.** `facts`: "Setting": "OK after leader only" / "OK after follower saves" / "OK after follower applies"; "Leader save": "{s} ms"; "Network, one way": "{n} ms"; "Follower": "saves {f} ms, applies {a} ms later"; "Reply to client": "{c} ms"; "Read on follower": "{q} ms after the OK". `tiles`: `leader-save` "Leader saves" (database), `f-save` "Follower saves", `f-apply` "Follower applies" (replica), `ok` "Client gets OK" (client), `read-old` "Then: reads old", `read-new` "Then: reads new" (client). The answer is the four events by time, then one read tile; one read tile stays unused. Ask: "Put the events in time order, then add what the follower read returns."

**Worked examples.** s 4, n 10, f 6, a 30, c 2, q 5.
on: 4, 20, OK 32, applied 50, read at 37: `["leader-save","f-save","ok","f-apply","read-old"]`.
remote_apply: applied 50, OK 62: `["leader-save","f-save","f-apply","ok","read-new"]`.
async: OK 6, read at 11: `["leader-save","ok","f-save","f-apply","read-old"]`.

**Seed varies** setting and every time.
**Boundary** (`order-on-apply-beats-ok`): setting `on` with a < n, so the apply lands before the OK and the read is new. **Tempting mistake** (`order-on-still-old`): the first worked example answered with `read-new`.
**Level 1:** `a` is within 3 ms of `n` (either side) under `on`, or `q` is within 3 ms of the moment the follower applies.

## stale-read (S03)

Which value each read gets. Rules K605, K609.

**Inputs.** `lags`: `{ f1, f2, f3 }` ms from a write on the leader until that follower shows it. `writes`: times in ms, level 0 `[0]`. `reads`: 4 to 7 of `{ id, node: "leader"|"f1"|"f2"|"f3", atMs }`.

**Rule.** The leader shows a write from its own time; a follower from write time + lag. No read time equals such a moment. A read lands in the bin of the newest write it shows.

**View.** `facts`: "Write saved on leader": "at 0 ms"; "F1 shows it": "{lag} ms later", same for F2, F3. `items`: "F2 at 120 ms". `bins` from the case (`bins` field): `old` "Old value", `new` "New value". Ask: "Sort each read by the value it returns."

**Worked example.** lags 20, 150, 600. leader@5 new; f1@50 new; f2@100 old; f2@200 new; f3@400 old.

**Seed varies** lags and reads; both bins used.
**Boundary** (`stale-just-before-lag`): a read 1 ms before a follower shows the write. **Tempting mistake** (`stale-late-read-slow-follower`): f3@400 put in "new" because an earlier read elsewhere already saw it.
**Level 1:** two writes (`[0, T]`), three bins (`v0` "Start value", `v1` "First write", `v2` "Second write"), and at least one read falls between the second write and the moment its follower shows it.

## own-write-route (S03)

Which copies may serve this user. Rules K610, K611, K612.

**Inputs.** `leaderPos`, `copies`: 3 or 4 followers `{ id, applied }`, `writePos` (position of this user's last write), `seenPos` (newest position an earlier read of this user showed, or null).

**Rule.** need = max(writePos, seenPos or 0). The leader, and every follower with `applied >= need`.

**View.** `facts`: "Your last write": "position {writePos}"; "Already seen": "up to position {seenPos}" (leave the fact out when null). `items`: `leader` "Leader · 60", followers "Follower B · 45" (piece `database`, `replica`). Ask: "Tap every copy that can answer without losing anything this user wrote or saw."

**Worked example.** leader 60; b 45, c 52, d 51; write 52: `["leader","c"]`.

**Seed varies** all positions. Keep at least one follower allowed and one refused in most cases.
**Boundary** (`own-exactly-at-write`): `applied == writePos` is allowed. **Tempting mistake** (`own-recent-but-behind`): tapping d, one position short, because it is nearly as fresh as c.
**Level 1:** `seenPos > writePos`, a follower sits between them (has the write, not what was seen) and one sits exactly at `seenPos`.

## shard-place (S04)

Where keys go under each scheme. Rules K613, K614, K616.

**Inputs.** `shards`: `{ id, lo, hi }` covering 0 to 99; the same bounds serve key values and hash values. `keys`: 4 to 6 of `{ id, key, hash }`, at least three keys close together (such as the three newest), hashes spread.

**Rule.** Range: the shard whose bounds hold `key`. Hash: the one whose bounds hold `hash`. Bounds are inclusive.

**View.** `facts`: "S1 holds": "0 to 33", one per shard. `bins`: the shards (piece `database`). `items`: "key 41 · h 87". `parts`: "By key range", "By hash". `answer`: `{ parts: [ {...}, {...} ] }`. Ask: "Put each key on its shard, once by key range and once by hash value."

**Worked example.** S1 0–33, S2 34–66, S3 67–99; keys (33,71), (34,12), (90,40), (91,5), (92,88). Range: S1, S2, S3, S3, S3. Hash: S3, S1, S2, S1, S3.

**Seed varies** bounds, keys and hashes. The two parts must differ.
**Boundary** (`place-on-range-end`): keys 33 and 34. **Tempting mistake** (`place-hash-by-key`): the second part answered like the first.
**Level 1:** four shards of unequal width, and every case has a key or a hash on a first or last value of a range.

## shard-reach (S04)

Which shards a query has to ask. Rules K613, K614, K615.

**Inputs.** `scheme`: `range` or `hash`. `shards` as above. `queries`: 2 or 3 of `{ type: "one", key, hash }` or `{ type: "span", lo, hi }`.

**Rule.** one: the shard holding `key` (range) or `hash` (hash). span: every shard whose bounds overlap lo..hi (range); all shards (hash, K615).

**View.** `facts`: "Scheme": "by key range" / "by hash of the key"; "S1 holds": "0 to 33" and so on. `items`: the shards. `parts` from the queries: "Key 41, hash 87" (range scheme: "Key 41"), "Keys 30 to 36". Ask: "For each query, tap every shard that has to be asked."

**Worked example.** S1 0–33, S2 34–66, S3 67–99. range: key 41 → [s2]; 30–36 → [s1,s2]; 70–80 → [s3]. hash: key 41 (hash 87) → [s3]; 30–36 → [s1,s2,s3].

**Seed varies** scheme, bounds and queries; each case has at least one of each type.
**Boundary** (`reach-span-crosses-end`): a span that pokes one key over a bound. **Tempting mistake** (`reach-hash-narrow-span`): a span of four keys under hashing answered with one shard.
**Level 1:** four shards, and every span touches exactly the first or last key of a neighbouring shard (under range), with hashed exact keys on a bound.

## ring-place (S05)

Key owners before and after a change, and so what moves. Rules K617, K618.

**Inputs.** Positions 0 to 99. `nodes`: `{ id: A..D, pos }` present before. `change`: `{ type: "join", node: {id,pos} }` or `{ type: "leave", id }`. `keys`: 4 to 6 of `{ id, pos }`, none on a node position.

**Rule.** Owner = the present node with the smallest position greater than the key's; if none, the node with the smallest position.

**View.** `facts`: "Ring": "0 to 99, clockwise, then 0"; "Nodes": "A 10 · B 35 · C 70"; "Change": "D joins at 55" / "B leaves". `bins`: all node ids that appear in the case, "Node A" (piece `database`). `items`: "key at 62". `parts`: "Before", "After". Ask: "Give each key its node, before the change and after it."

**Worked example.** A 10, B 35, C 70; D joins at 55; keys 5, 20, 40, 60, 80. Before: A, B, C, C, A. After: A, B, D, C, A.

**Seed varies** positions, join or leave, keys. At least one key moves, at least one stays, and one key is above the highest node.
**Boundary** (`ring-wraps-past-top`): a key above every node. **Tempting mistake** (`ring-nearest-node`): key 60 given to D because D is closest (worked example).
**Level 1:** two changes, a join and then a leave, with three parts ("Before", "After D joins", "After B leaves"; labels from the case), and always a key above the highest node.

## quorum-pick (S06)

Read and write counts. Rules K619, K620, K621.

**Inputs.** `copies`: 3 or 5 reply times in ms, `null` for down. `writeLimit`, `readLimit` (null at level 0). `busy`: `reads` or `writes`.

**Rule.** N = number of copies, down ones included. Wmax = copies replying at or under `writeLimit`; Rmax = copies replying at or under `readLimit` (all up copies when null). Need R + W > N, W <= Wmax, R <= Rmax. The busier side takes its smallest value, then the other its smallest. So busy reads: R = N − Wmax + 1, W = N − R + 1. Busy writes: W = N − Rmax + 1, R = N − W + 1. Use only cases where this exists and neither R nor W is 1 (both dials start at 1).

**View.** `facts`: "Copies": "{N}"; "Reply times": "4, 7, 12, 30, down ms"; "Writes": "done within {L} ms"; "Reads": "no time limit" / "done within {L} ms"; "Busier side": "reads" / "writes". `dials`: `r` "R: read replies", `w` "W: write replies", min 1, max 5 (N when 3: put `n` in the case and bind max). Answer `{"r":n,"w":n}`. Ask: "Reads must see writes, in time. Set the busier side's count lowest, then the other."

**Worked example.** times 4, 7, 12, 30, down; writeLimit 20; busy reads. Wmax 3, so R 3, W 3.

**Seed varies** N, times, limits, busy side.
**Boundary** (`quorum-reply-at-limit`): a copy replying exactly at the limit counts. **Tempting mistake** (`quorum-forgets-down-copy`): in the example, R = 2 by taking N as the four copies that are up.
**Level 1:** `readLimit` is set too, at least one copy is down, and the reply sitting on a limit appears in every case.

## partition-answer (S07)

What each read gets while the network is split. Rules K622, K623, K624.

**Inputs.** `store`: `majority` or `available`. `sides`: lists of copy numbers (level 0: two sides of 5 copies). `writeSide`: index of the side that took a write after the split (majority store: the majority side; null when no side has a majority). `reads`: 4 to 7 of `{ id, copy }`.

**Rule.** majority: copy on a side with more than half of all copies → `latest`, else `refused`. available: copy on `writeSide` → `latest`, else `old`.

**View.** `facts`: "Store": "needs a majority" / "answers on every side"; "New write": "reached side A after the split" (name the side) / "none could be saved". `diagram`: replica nodes "Copy 1".. with `zones` "Side A", "Side B" (nodes of a zone next to each other, use `at`). `bins`: `latest` "Latest value", `old` "Old value", `refused` "No answer". `items`: "Read at copy 4". Ask: "The link is cut. Sort each read by what the client gets."

**Worked example.** sides [1,2,3] [4,5], write on A. majority store: reads at 1, 3, 4, 5 → latest, latest, refused, refused. available store with the write on B: read at 1 → old, at 4 → latest.

**Seed varies** store, which copies fall on each side, the write side, the reads.
**Boundary** (`cut-no-majority`): sides 2, 2, 1 with a majority store: every read refused. **Tempting mistake** (`cut-small-side-has-latest`): available store, write on the small side, big side assumed to be current.
**Level 1:** six copies split 3 and 3, or five split 2, 2, 1, for a majority store (no side has more than half); an available store gets three sides.

## else-cost (S07)

The healthy case: time against staleness. Rules K621, K625.

**Inputs.** `leaderSave` ms, `rtts`: 3 or 4 round trips to followers, unsorted, each including the follower's save. `wait`: `none`, `majority`, `all`. All copies asked at once.

**Rule.** none: ms = leaderSave. all: leaderSave + the largest round trip. majority: copies N = followers + 1; k = floor(N/2) followers needed; leaderSave + the k-th smallest. Flag `stale` ("some follower may still be behind at OK"): true for none and majority, false for all.

**View.** `facts`: "Copies": "leader and {n} followers"; "Leader save": "{s} ms"; "Round trips": "20, 35, 90, 180 ms"; "OK is sent after": "the leader alone" / "a majority has saved" / "every copy has saved". `dials`: `ms` "Time to OK", min 0, max 400, step 5, unit "ms" (all times multiples of 5). `flags`: `stale` "A copy may be behind". Ask: "No fault now. Set the time to OK, and say if a copy may still be behind."

**Worked example.** save 5, round trips 20, 35, 90, 180, majority: 3 of 5 copies, so the second follower: 40, stale true. all: 185, false. none: 5, true.

**Seed varies** save, round trips, follower count, wait.
**Boundary** (`wait-majority-even-copies`): leader and 3 followers, majority 3 of 4, so 2 followers. **Tempting mistake** (`wait-adds-round-trips`): adding the round trips instead of taking one of them.
**Level 1:** `majority` or `all` only; under majority the copy count is even, and two round trips are within 10 ms of the deciding one.

## read-allowed (S08)

Which results each guarantee permits. Rules K626, K627, K628, K610, K612.

**Inputs.** Two keys with start values; `writes`: 4 or 5 of `{ n, key, value, minutesAgo }`, oldest first, each value new; `bound` minutes (no write exactly that old); `models`: list of `strong`, `eventual`, `prefix`, `bounded` (level 1 adds `own`, `monotonic`); `ownWrites`, `seenWrites`: write numbers; `items`: 5 or 6 results `{ id, a, b }`.

**Rule.** A read reflects a set S of the writes; each key then shows the newest write to it in S, or its start value. A result is allowed when some permitted S gives it. strong: S = all. eventual: any S. prefix: S = the first k writes, any k from 0. bounded: S holds every write older than the bound. own: S holds `ownWrites`. monotonic: S holds `seenWrites`. The oracle tries all subsets.

**View.** `facts`: "At the start": "Seats 9 · $10"; "Bounded means": "writes over {bound} min old must show"; at level 1 "This reader": "made write 4, has seen write 3". `strips`: "Writes, oldest first", `label` "Seats 8", `sub` "30 min ago". `items`: "Seats 7 · $15". `parts` from `models`: "Strong", "Eventual", "Consistent prefix", "Bounded staleness", "Read your writes", "Monotonic reads". Ask: "For each promise, tap every result the read may return."

**Worked example.** start Seats 9, $10; writes 1 Seats 8 (30), 2 $12 (20), 3 Seats 7 (8), 4 $15 (2); bound 10. Results A 7/15, B 9/10, C 8/12, D 7/12, E 8/15, F 9/15. strong [A]; eventual all six; prefix [A,B,C,D]; bounded [A,C,D,E]. Level 1 with own [4]: [A,E,F]; with seen [3]: [A,D].

**Seed varies** key names (pool), values, ages, bound, results. Every case includes a result only eventual allows, one that prefix allows and bounded refuses, and one the other way round.
**Boundary** (`allowed-prefix-not-bounded`): B and E in the example. **Tempting mistake** (`allowed-ladder`): taking bounded as a narrower prefix and refusing E.
**Level 1:** six parts, and in every case a write sits one minute either side of the bound.

## Evidence

Pointers only; the wording of rules and cards is ours. All sources opened on 2026-12-23.

| Rule | Source, section | What to look for |
|---|---|---|
| K601 | azure-autoscaling, Autoscaling | the two ways to scale |
| K602 | azure-autoscaling, Autoscaling | resizing and unavailability; old instances during scale out. "Always/never" is our simplification |
| K603 | aws-reliability-principles, Design principles | scale horizontally. The capacity arithmetic is ours |
| K604 | azure-scale-out, Recommendations | instance stickiness. "One machine only" is ours |
| K605 | postgresql-standby, 26.2.5 | asynchronous by default, small delay |
| K606 | postgresql-standby, 26.2.8 | commit waits for both disks |
| K607 | postgresql-standby, 26.2.8.2 | the priority method |
| K608 | postgresql-wal-config, 19.5.1 | `synchronous_commit` values |
| K609 | postgresql-hot-standby, 26.4.1 | delay, differing results |
| K610 | terry-baseball, 2 | Read My Writes |
| K611 | terry-baseball, 2 | consistent prefix: a replica taking writes in order. The position test is our use of it |
| K612 | terry-baseball, 2 | Monotonic Reads |
| K613 | mongodb-ranged-sharding, Ranged Sharding | contiguous ranges |
| K614, K615 | mongodb-hashed-sharding, Hashed Sharding | close values apart; targeted against broadcast |
| K616 | mongodb-hashed-sharding, Hashed vs Ranged Sharding | always-increasing key |
| K617, K618 | dynamo-sosp07, 4.2 | clockwise to a larger position; only neighbours affected. One position per node is ours (Dynamo uses many) |
| K619 | cassandra-dynamo, Tunable Consistency | writes go to all, the level sets replies awaited. Failing with too few is ours |
| K620 | cassandra-dynamo, Picking Consistency Levels | W + R > RF |
| K621 | dynamo-sosp07, 4.5 | latency set by the slowest of R or W |
| K622 | abadi-pacelc, CAP IS FOR FAILURES | choice only under partition |
| K623 | etcd-failures, Network partition | majority and minority sides |
| K624 | abadi-pacelc, PACELC | the definition; PA/EL stores |
| K625 | abadi-pacelc, DATA REPLICATION | synchronous against asynchronous |
| K626, K627 | terry-baseball, 2 | the definitions table |
| K628 | terry-baseball, 2 | strength as size of the result set; the four middle ones |
