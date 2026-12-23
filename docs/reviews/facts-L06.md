# Facts check, line L06 (L06-S09 skipped, lead C)

Result: 28 rules OK, 0 WRONG, 0 UNSUPPORTED, 0 SECTION. Every cited heading exists on the page fetched today. One board contradicts a rule (else-cost, "wait for all").

Method: two cases per family (24) worked by hand from the rule text, then compared with `expected.json`: all match. Board text of the cases compared with the case data by script: no swapped number or name.

## Problems to fix, most serious first

1. **else-cost, wait = all** (`wait-every-copy`, `wait-all-three`, `wait-all-one-far`, and replays). The board says "every copy has saved" and the answer is "no copy is behind". K608 and the S02 card say a saved change may not be shown to readers yet, so a player who learned S02 will tick the flag and be marked wrong.
   Fix in `content/families/else-cost/family.json`: `"all": "every copy has saved and shows it"`, and Round trips value `"{$.board.rtts}, save and apply included"`.
2. **read-allowed, fact "A read reflects: any set of writes, or none; newest per key".** It reads as true for all promises, which contradicts Strong (K626). It also hands over the Eventual part (tap everything).
   Fix: label `Each key shows`, value `its newest write that the read includes, else the start value`.
3. **read-allowed, reader fact "made write #2, has seen #3"** (`allowed-reader-own`, `allowed-reader-saw-newer`, replays). The solver means "an earlier read included #3, maybe not #1 or #2". After own-write-route ("seen up to position N") a player can read it as "writes 1 to 3", which changes the Monotonic answer (`r5` in `allowed-reader-own`, `r4` in `allowed-reader-saw-newer`).
   Fix: `made write #2; an earlier read showed #3 (not always the ones before it)`, in `solve.js` `board.reader` and both cases.
4. **L06-S04 card point 4** states "under hashing a span is sent to every shard" as a fact. The source and K615 say "likely"; "every" is the game rule.
   Fix: `A query for one exact key can go to one shard. Under hashing, a span's keys can be anywhere, so here every shard is asked.`
5. **L06-S07 card point 4** is hard to read ("favours answering replies on both sides").
   Fix: `A store that puts answering first replies on both sides of a split, so some answers can be out of date.`
6. **L06-S08 goal** (`content/lines/L06/titles.json`) "from strong to eventual" suggests one ladder, which K628 denies and `allowed-ladder` tests.
   Fix: `Mark which results each guarantee lets a reader see.` (The older goal in `data/curriculum.json`, "Order models from strongest to weakest", is wrong; this override must stay.)
7. Minor: **L06-S05 goal** says "when a node joins"; boards also remove nodes. Fix: "joins or leaves".
8. Minor: **L06-S03 card point 1** "take reads off the leader" is not stated by K609 to K612. It is true per the Hot Standby page; optional: start K609 with "A follower can answer reads."

## Rules

| id | verdict | evidence (own words) | fix |
|---|---|---|---|
| K601 | OK | "Autoscaling": up/down changes capacity, out/in changes the number of instances. Order of names is right. | none |
| K602 | OK | "Autoscaling": resizing often needs downtime; old instances can serve while new ones start, if design and routing allow. Game rule marked. | none |
| K603 | OK | "Design principles": replace one large resource with several small ones to limit one failure. Game rule marked. | none |
| K604 | OK | "Recommendations": stickiness limits scale-out; session state in memory is a cause. "1 machine only" is stronger than "limits" but marked as a game rule. | none |
| K605 | OK | "26.2.5. Streaming Replication": stream of WAL records, asynchronous by default, small delay. | none |
| K606 | OK | "26.2.8. Synchronous Replication": commit waits for the log on disk of primary and standby. | none |
| K607 | OK | "26.2.8.2. Multiple Synchronous Standbys": FIRST takes by list priority, next one replaces a lost one. The `misconception` "nearest" is true under ANY; it is not shown to players. | none |
| K608 | OK | "19.5.1. Settings": local flush only, `on` = standby flushed, `remote_apply` = also visible to queries. | none |
| K609 | OK | "26.4.1. User's Overview": delay, two answers for the same query, eventually consistent. | see 8 |
| K610 | OK | "2. Read Consistency Guarantees": read my writes covers the client's own writes, or later ones. | none |
| K611 | OK | Same section: writes arrive in one order; a replica behind the master holds an initial run of them. Log positions are our model and marked. | none |
| K612 | OK | Same section: a later read returns the same or newer. | none |
| K613 | OK | "Ranged Sharding": contiguous ranges, close keys likely together, range reads can be targeted. | none |
| K614 | OK | "Hashed Sharding": close keys unlikely to share a shard, more even spread. Game rule marked. | none |
| K615 | OK | "Hashed Sharding": equality goes to one shard, a ranged query is more likely broadcast. "Asks every shard" marked. | card, see 4 |
| K616 | OK | "Hashed vs Ranged Sharding": growing key sends most inserts to the top range; hashing spreads them. No card carries K616 and no board says keys grow; no board needs it. | none |
| K617 | OK | "4.2 Partitioning Algorithm": clockwise to the first node with a larger position. One position and no key on a node: marked, and true in all cases and the generator. | none |
| K618 | OK | "4.2 Partitioning Algorithm": join or leave affects only immediate neighbours. | none |
| K619 | OK | "Tunable Consistency": writes go to all replicas; the level sets how many must answer. The "should exist" meaning of N sits in the parent section "Multi-master Replication: Versioned Data and Tunable Consistency". The page does not say a short operation fails (game rule, marked). Dynamo itself uses substitute nodes, but this rule does not cite it. | optional: section = the parent heading; optional source for "fails": https://cassandra.apache.org/doc/latest/cassandra/troubleshooting/finding_nodes.html, "Client Logs and Errors" (opened: `UnavailableException` rejects the query) |
| K620 | OK | "Picking Consistency Levels": W + R > RF makes the sets overlap, so acknowledged writes are visible. | none |
| K621 | OK | "4.5 Execution of get () and put () operations": latency set by the slowest of the R or W replicas. | none |
| K622 | OK | "CAP IS FOR FAILURES": the choice is forced only when a partition exists. | none |
| K623 | OK | "Network partition": majority side stays available, minority side does not. "Latest on the majority side" is marked. | none |
| K624 | OK | "PACELC": A against C when partitioned, else L against C; PA systems give up consistency. Game rule marked. | none |
| K625 | OK | "DATA REPLICATION": synchronous waits and is limited by the slowest; asynchronous answers before copying. | none |
| K626 | OK | "2. Read Consistency Guarantees": strong sees all earlier writes, eventual any subset. | none |
| K627 | OK | Same section: prefix from the first write; bounded sees all old writes or more. | none |
| K628 | OK | Same section: fewer possible results is stronger; the four middle ones are not ranked. | none |

## Game simplifications

All are marked "In this game" in the rule, and the ruling adds "Simplified model" when a case cites a simplified rule.

| rule | clear before answering | contradicts source |
|---|---|---|
| K602 resize stops service | yes, board fact "A swap" | no; source says "often" |
| K603 failed machine | yes, "Must survive" and card point 4 | no |
| K604 one machine | yes, board fact "Logins" | no; stricter than "limits", marked |
| K611 log position | yes, "A copy at N has writes 1 to N" | no |
| K619 too few replies fails | yes, S06 card point 5 | no |
| K623 majority side current | enough: "reached all of side A" | no; etcd API guarantees (opened, https://etcd.io/docs/v3.5/learning/api_guarantees/) gives current reads by default, stale only for `serializable` |

## Does anything give the answer away?

- Cards: no card point gives a case's answer.
- `scale-plans` "kept in memory: 1 machine only": it is a rule the player needs, not the answer to one board (they must still count machines and capacity). It cannot simply go, because the S01 card only says "gets in the way". It does make the Grow plans obvious. If you want the board to teach less: fact `kept in one server's memory`, and card point 5 `Adding machines needs any of them to serve any user. In this game, a login kept in one server's memory means one machine only.`
- `else-cost` "asks all at once" and `quorum-pick` "all asked at once": needed rules (the S07 card does not carry K621). Keep.
- Case `note`s name the tempting mistake (for example `quorum-forgets-down-copy`, `commit-order` `order-on-still-old`), but only `ui/stub-play.js` renders them. No change while the real templates are used.
- Asks and labels: nothing else found.
- Missing rule on a board: none found.
