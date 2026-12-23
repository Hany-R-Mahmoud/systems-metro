# Line 8, Coordination Line: family designs

Rules are in `content/knowledge/L08.json` (K801 to K829). No station of this line belongs to lead C.

| Station | Families (step order) | Template |
|---|---|---|
| S01 | `skew-order`, `clock-interval` | mark, sort |
| S02 | `lamport-stamp`, `lamport-order` | dial, order |
| S03 | `vector-stamp`, `vector-order` | dial, sort |
| S04 | `election-order` | order |
| S05 | `log-commit`, `log-repair` | trace, order |
| S06 | `quorum-size`, `split-sides` | dial, sort |
| S07 | `lease-handover`, `fence-check` | dial, sort |
| S08 | `commit-paths` | order |
| S09 | `saga-walk` | trace |

Suggested split: writer 1 takes S01 to S04 (7 families), writer 2 takes S05 to S09 (8 families).

Common points:
- An `ask` says what to do on the board and never states the deciding rule. Cards show only parts and plain rules; the surprise is for the board and the ruling.
- The first case of each `cases.json` shows the rule plainly and is not the boundary, so no station sets `first`.
- Use the node ids, pieces and labels of the station card where the same part is meant.
- A case never has two right answers. No family needs `accepts`.
- `level` 1 is a harder repeat visit; each family says what it tightens.
- `titles.json` changes the goal of S07: a store turns a late write away only once it has seen a newer number, so "reject a late write from an expired holder" is not always true.

## Where each rule comes from

| Rule | Source id, section | Pointer |
|---|---|---|
| K801 | spanner-truetime-docs, External consistency | a lagging local clock gives the later transaction the earlier stamp |
| K802 | spanner-osdi12, 3 TrueTime | reading is an interval that holds the true time |
| K803 | lamport-time-clocks, The Partial Ordering | three conditions of happened-before; concurrent |
| K804 | same, Logical Clocks | rules IR1 and IR2 |
| K805 | same, Ordering the Events Totally | ties broken by any fixed order of processes |
| K806 | same, Logical Clocks | the converse of the clock condition is not expected |
| K807 | mattern-vector-time, 7 Vector time | tick own entry first; on receive take the maximum per entry |
| K808 | same, Definition 4 | less-or-equal, less, concurrent |
| K809 | same, 8 The structure of vector time | Theorem 10 |
| K810 | raft-paper, 5.2 Leader election | timeout, new term, self vote, random timeouts |
| K811 | same | one vote per term; majority of the full cluster |
| K812 | same, 5.4.1 Election restriction | last term, then length |
| K813 | same, 5.1 Raft basics | stale terms; stepping down |
| K814 | same, 5.3 Log replication (and 5.4.2) | committed on a majority, applied, answered; own term only |
| K815 | same, 5.3 | consistency check on the preceding entry |
| K816 | same, 5.3 and Figure 2 | step back one; delete the conflict and all after it |
| K817 | etcd-faq, Why an odd number of cluster members? | quorum and tolerance table |
| K818 | etcd-faq, What is failure tolerance? | only a majority partition goes on |
| K819 | raft-paper, 8 Client interaction | a replaced leader may not know |
| K820, K821 | etcd-lock-notes, Notes on the usage of lock and lease | TTL, revoke; holder may still claim it |
| K822 | chubby-osdi06, 2.3 (and 2.4) | lock generation number rises from free to held |
| K823 | chubby-osdi06, 2.4 Locks and sequencers | check against the newest sequencer the server has seen |
| K824 | gray-lamport-commit, 3.1 The Protocol (and 2) | commit after Prepared from all |
| K825 | same | working participant may abort; coordinator aborts on timeout |
| K826 | same, 3.3 The Problem with Two-Phase Commit | prepared participants block without the coordinator |
| K827 | sagas-1987, 1. INTRODUCTION | each step commits; compensations amend a partial run |
| K828 | sagas-1987, 4. BACKWARD RECOVERY (guarantee also in 1) | running step aborted; compensate newest first |
| K829 | azure-saga, Key concepts in the Saga pattern | compensable, pivot, retryable |

## S01

### `skew-order` (mark; K801)
- Decide: which messages a log sorted by stamp shows received before they were sent.
- Ask: "Tap each message the log, sorted by stamp, shows arriving before it was sent."
- Case: `machines` `[{id, error}]` (2 or 3; ms, a multiple of 10 from -80 to 80, plus means fast), `messages` `[{id, from, to, sent, travel}]` (4 to 6; `sent` and `travel` in true ms).
- Method: send stamp = `sent + error(from)`; receive stamp = `sent + travel + error(to)`. Mark when receive stamp < send stamp. Never equal.
- View: facts "Clock A" "40 ms fast" / "20 ms slow" / "exact"; one strip of messages, label "M1 A to B", sub "sent 100, takes 15"; items the message ids.
- Example: A +40, B -20, C 0. M1 A-B 100/15 (140, 95) marked; M2 B-A 200/15 (180, 255); M3 A-C 300/50 (340, 350); M4 C-B 400/15 (400, 395) marked; M5 A-C 500/30 (540, 530) marked. Answer M1, M4, M5.
- Seed varies: machine count, errors, directions, travel times.
- Boundary: the clock gap is 5 ms more or less than the travel time.
- Tempting mistake: marking every message sent to a slower clock, whatever the travel time (M3).
- Level 1: three machines, six messages, and every case has one gap 5 ms over its travel time and one 5 ms under.

### `clock-interval` (sort; K802)
- Decide: whether two readings with error bounds can be ordered.
- Ask: "For each pair of readings, say which event was first, if you can."
- Case: `pairs` `[{id, x: {t, e}, y: {t, e}}]` (6).
- Method: `x.t + x.e < y.t - y.e` → `x`; `y.t + y.e < x.t - x.e` → `y`; else `unsure`.
- View: items "X 100±7 Y 118±7"; bins "X was first", "Y was first", "Can't tell".
- Example: (100±7, 118±7) x; (100±7, 110±7) unsure; (130±4, 118±4) y; (200±5, 210±5) unsure; (300±2, 306±2) x; (400±10, 385±4) y.
- Seed varies: readings and bounds; every bin gets at least one.
- Boundary: spans that only touch (205 and 205) → unsure.
- Tempting mistake: the smaller reading was first (second pair).
- Level 1: the two bounds differ in every pair, and each case has one touching pair and one pair 1 ms clear.

## S02

### `lamport-stamp` (dial; K803, K804)
- Decide: the number of each event.
- Ask: "Set the Lamport number of each event."
- Case: `start` `{P, Q, R}` (last number used by each), `events` in real order `[{id, proc, sends?, gets?}]` (4 to 6, at least 2 messages; a receive is listed after its send).
- Method: `gets` → `max(last[proc], number of that message) + 1`, else `last[proc] + 1`; a send carries the event's number.
- View: facts "P last used" and so on (3); strip "Events, in real order" ("1 P sends m1"); one dial per event, labelled the same, 0 to 60, start 0.
- Example: start P 4, Q 1, R 9. P sends m1 → 5; Q local → 2; Q gets m1 → 6; Q sends m2 → 7; R gets m2 → 10; P local → 6.
- Seed varies: starting numbers, which process does what, message routes.
- Boundary: the receiver is already ahead of the message (R → 10).
- Tempting mistake: receive = message number + 1 (R → 8), or ignoring the message (Q → 3).
- Level 1: six events, three messages; in every case one receiver is ahead, one behind and one level with the message's number.

### `lamport-order` (order; K805, K806)
- Decide: the single order all processes agree on.
- Ask: "Put the events in the order every process will agree on."
- Case: `rank` (the three process names, never required to be alphabetical), `events` `[{id, proc, stamp}]` (5 to 7; a process never repeats a number).
- Method: sort by `(stamp, position of proc in rank)`.
- View: fact "Equal numbers" "R, then P, then Q"; tiles "a: P number 4", listed shuffled.
- Example: rank R, P, Q; a P4, b Q2, c R4, d P1, e Q4, f R6 → d, b, c, a, e, f.
- Seed varies: rank, numbers, processes.
- Boundary: a three-way tie.
- Tempting mistake: settling ties by name order or by the order of the list.
- Ruling detail: a smaller number placed first is not proof that it caused the later one (K806).
- Level 1: two tie groups, one of three, and `rank` is never alphabetical.

## S03

### `vector-stamp` (dial; K807)
- Decide: both vectors after a send and its receive.
- Ask: "Set the vector clock of each of the two events."
- Case: `clocks` `{P, Q, R}` (3 counts each), `from`, `to`. A process's own count is at least as high as anyone else's copy of it.
- Method: sender adds 1 to its own count; the message carries that vector. Receiver adds 1 to its own count, then takes the larger per place.
- View: facts "P holds" "[3,1,0]" and so on; strip "P sends to Q", "Q receives"; six dials "Send: P count" to "Receive: R count", 0 to 30, start 0. A dial whose answer is 0 starts at 1.
- Example: P [3,1,0], Q [1,4,2], R [0,0,5]; P sends to Q. Send [4,1,0]; receive [4,5,2].
- Seed varies: counts, sender, receiver.
- Boundary: a place where the receiver already holds the larger count and keeps it.
- Tempting mistake: copying the message vector, or forgetting the receiver's own +1.
- Level 1: a relay. The first send is given as a fact; the player sets the middle receive and the receive at the third process (six dials), so a count travels two hops.

### `vector-order` (sort; K808, K809)
- Decide: before, after or concurrent.
- Ask: "Sort each pair: did one event happen before the other?"
- Case: `pairs` `[{id, a, b}]` (6; counts 0 to 9, never equal vectors).
- Method: no entry of a above b → `a-first`; no entry of b above a → `b-first`; else `concurrent`.
- View: fact "Each tile" "A | B"; items "2,1,0 | 3,1,0"; bins "A before B", "B before A", "Concurrent".
- Example: 210|310 a; 401|120 concurrent; 022|123 a; 333|233 b; 500|011 concurrent; 111|120 concurrent.
- Seed varies: the vectors; every bin gets at least one.
- Boundary: only one place differs → ordered.
- Tempting mistake: the bigger total is later (500|011).
- Level 1: four processes, and every concurrent pair has one vector higher in all places but one.

## S04

### `election-order` (order; K810, K811, K812, K813)
- Decide: who stands for election, in turn, and who wins.
- Ask: "Put in order each node that stands for election, ending with the winner."
- Case: `term`, `nodes` `[{id, up, ms, lastTerm, lastSlot}]` (5 or 7; the old leader is down; a majority is up; timeouts at least 40 ms apart).
- Method: majority = `floor(n/2)+1` of all nodes. Go through up nodes by `ms`. Votes = 1 + other up nodes whose `(lastTerm, lastSlot)` is not greater than the candidate's. Stop at the first with a majority.
- Generator limit: the candidates that fail must each have a strictly newer log than the failed one before. Then no later candidate gave an earlier one its vote, which would restart its timer. Messages arrive before the next timer runs out.
- View: diagram of nodes, label "N2 150 ms", tag "t3 s9" or "down"; facts "Nodes", "Term now", "Tag" "last term, last slot"; tiles are all nodes.
- Example: term 4; N1 down; N2 150 ms t3 s9; N3 200 t4 s6; N4 260 t4 s8; N5 320 t4 s8. N2 gets 1 vote, N3 gets 2, N4 gets 4. Answer N2, N3, N4.
- Seed varies: size, who is down, timeouts, logs; 0, 1 or 2 failed candidates.
- Boundary: equal logs get the vote; a win with exactly the majority.
- Tempting mistake: the first to time out wins, or the longest log wins (N2).
- Level 1: seven nodes, two down, at least two failed candidates.

## S05

### `log-commit` (trace; K814, K815, K816)
- Decide: which followers' answers commit the entry, and in what order they arrive.
- Ask: "Trace the change: the leader, each yes it waits for in arrival order, then the client."
- Case: `followers` `[{id, ms, lacks, up}]` (4; `lacks` 0 to 3 older entries missing from the end; `ms` is one round trip). The leader has just been elected and sends to all at once.
- Method: a follower says yes at `ms × (lacks + 1)` (one refusal per missing entry, then success). Need `floor(n/2)` follower yeses (n = followers + 1). No two yes times equal; enough followers are up.
- View: client, leader, followers; labels "F1 10 ms", tags "lacks 3" or "down"; facts "Cluster", "Leader" "just elected", "Time shown" "one round trip"; start `client`.
- Answer: client, leader, then `f, leader` for each needed yes, then client.
- Example: F1 10 ms lacks 3 (40); F2 30 lacks 0 (30); F3 20 lacks 0 (20); F4 50 lacks 0 (50). Answer client, leader, f3, leader, f2, leader, client.
- Seed varies: round trips, lacks, who is down.
- Boundary: only just enough followers are up.
- Tempting mistake: the quickest round trips (F1 first).
- Level 1: seven nodes (three yeses needed), at least one down and one quick follower that is behind.

### `log-repair` (order with parts; K815, K816)
- Decide: which slots the leader tries, and which entries the follower throws away.
- Ask: "Add the slots the leader tries to match, in turn, then those the follower drops."
- Case: `leader` (terms by slot, 4 to 6), `follower` (terms, up to 7). `m` = last slot where they agree, `1 <= m < leader length`; the follower has a slot `m+1`; at every shared slot after `m` the terms differ; logs before `m` are equal; terms never fall along a log.
- Method: tried = leader length down to `m`. Dropped = follower slots `m+1` to its end.
- View: two strips ("term 2", sub "slot 3"); tiles "Slot 1" to "Slot 7"; parts "Leader tries", "Follower drops"; the second is compared without order.
- Example: leader 1,1,2,4,4; follower 1,1,2,3,3,3. Tried 5, 4, 3. Dropped 4, 5, 6.
- Seed varies: lengths, terms, `m`.
- Boundary: a follower shorter than the leader: a slot it lacks is tried and fails.
- Tempting mistake: dropping only the slots the leader also has (misses slot 6).
- Level 1: the follower is longer than the leader and `m` is at least three slots back.

## S06

### `quorum-size` (dial; K817)
- Decide: the majority, and how many more can be lost.
- Ask: "Set the majority, and how many more members the cluster can lose."
- Case: `members` (3 to 25), `stopped` (0 to members - majority).
- Method: `need = floor(members/2)+1`; `more = members - need - stopped`.
- View: facts "Members", "Stopped now"; dials "Majority" and "Can still lose", 0 to 25, start 0; a dial whose answer is 0 starts at 1.
- Example: 6 members, 1 stopped → 4 and 1.
- Seed varies: size, stopped.
- Boundary: even size with `more = 0`.
- Tempting mistake: half (3 of 6), or a majority of the running members only.
- Level 1: even size and at least one stopped in every case.

### `split-sides` (sort; K818)
- Decide: after a split, which side, if any, can still commit.
- Ask: "For each split, say which side can still commit writes."
- Case: `items` `[{id, members, a, b}]` (6; `a + b <= members`; the rest are stopped).
- Method: the side with at least `floor(members/2)+1`, else `neither`.
- View: facts "Each tile" "cluster size, side A, side B", "Rest" "stopped"; items "of 7: A3, B2"; bins "Side A", "Side B", "Neither".
- Example: of 7: A3 B3 neither; of 7: A4 B2 A; of 5: A2 B3 B; of 5: A2 B2 neither; of 6: A3 B3 neither; of 7: A3 B2 neither.
- Seed varies: sizes and sides; every bin gets at least one.
- Boundary: exactly half is not enough; exactly the majority is.
- Tempting mistake: the bigger side wins (of 7: A3 B2).
- Level 1: every item has stopped members, and each case has an even half split.

## S07

### `lease-handover` (dial; K820, K821)
- Decide: when A's lease ends and when B gets the lock.
- Ask: "Set when A's lease ends, and when B gets the lock."
- Case: `lease` (s), `renews` (times, each before the lease it renews runs out; 0 to 3), `pause` (after the last renewal, before the end), `bAsks`. A takes the lock at 0 and never comes back in time.
- Method: `end = last renewal (or 0) + lease`; `bGets = max(bAsks, end)`.
- View: facts "Lease", "A renews at" ("6 s, 13 s" or "never"), "A pauses at", "B asks at"; dials 0 to 90, start 0.
- Example: lease 10, renews 6 and 13, pause 15, B asks 18 → 23 and 23.
- Seed varies: lease, renewals, pause, B's time.
- Boundary: B asks after the lease has ended and gets it at once.
- Tempting mistake: the lease ends one lease after the start (10), whatever the renewals.
- Level 1: C also waits, asking after B; waiters are served in asking order (a fact) and B never renews. Third dial: `cGets = max(cAsks, bGets + lease)`.

### `fence-check` (sort; K822, K823)
- Decide: what the store does with each write, in arrival order.
- Ask: "All writes arrive after C took the lock. Sort what the store does with each."
- Case: `seen` (newest number at the store), `holders` A, B, C with numbers n, n+1, n+2 (`seen <= n`), `writes` `[{id, by}]` (5 to 7, in arrival order).
- Method: number >= `seen` → `stored` and `seen` = number; else `refused`.
- View: facts "Newest seen", "Arrive" "top to bottom", "When" "after C took over"; items "1: A, number 7"; bins "Stored", "Refused".
- Example: seen 6; writes A7, A7, B8, A7, B8, C9, B8 → stored, stored, stored, refused, stored, stored, refused.
- Seed varies: numbers, order of writes.
- Boundary: an old holder's write that arrives before any newer number is stored; an equal number is stored.
- Tempting mistake: refusing every write that is not from C.
- Level 1: every case has an old holder's write stored before a newer number arrives and another from the same holder refused after it.

## S08

### `commit-paths` (order with parts; K824, K825, K826)
- Decide: what each participant answers and how it ends.
- Ask: "For each participant, put its answer and then how it ends."
- Case: `participants` `[{id, can}]` (2 to 4; `can` is `yes`, `no` or `silent`), `toldBeforeFail` (null if the coordinator stays up, else how many, in list order, it told before failing).
- Method: decision = commit only if all `yes`, else abort. `yes` → [prepared, decision if told, else waits]. `no` → [says no, aborts]. `silent` → [aborts] (it may abort by itself).
- View: facts per participant ("can commit", "cannot commit", "no answer in time") and "Coordinator" ("stays up", "fails, told P1 only"); tiles "Says prepared", "Says no", "Commits", "Aborts", "Waits"; one part per participant.
- Example: P1, P2, P3 all yes, coordinator fails after telling P1 → P1 prepared, commits; P2 and P3 prepared, waits. With P2 no and P3 silent, coordinator up: P1 prepared, aborts; P2 says no, aborts; P3 aborts.
- Seed varies: number, answers, when the coordinator fails.
- Boundary: the coordinator fails before telling anyone: prepared ones wait, a "no" still aborts.
- Tempting mistake: a prepared participant aborts or commits on its own; most saying yes is enough.
- Level 1: four participants and the coordinator fails part way in every case.

## S09

### `saga-walk` (trace; K827, K828, K829)
- Decide: every call the coordinator makes, forwards and back.
- Ask: "Send the coordinator to each service it calls, in order."
- Case: `steps` (3 to 5, in this chain order: Orders, Stock, Payments, Shipping, Email), `pivot` (a step or null), `fail` `{at, tries}`.
- Method: if `at` is at or before the pivot, or there is no pivot: call steps up to `at`, then call the earlier steps again, newest first. If `at` is after the pivot: it fails `tries` times, is called again each time until it works, then the remaining steps run.
- View: coordinator `saga` with a link to each service; strip of steps with sub "no way back" on the pivot; fact "Fails" ("Payments: refused" before or at the pivot, "Shipping: times out twice" after it); start `saga`. Each call is `service, saga`.
- Example: Orders, Stock, Payments (pivot), Shipping. Payments refused → saga, order, saga, stock, saga, pay, saga, stock, saga, order, saga. Shipping times out once → saga, order, saga, stock, saga, pay, saga, ship, saga, ship, saga.
- Seed varies: which services, pivot, failing step, tries.
- Boundary: the pivot step itself fails, so the earlier steps are undone.
- Tempting mistake: also undoing the failed step, undoing oldest first, or undoing after the pivot.
- Level 1: five steps, a pivot in every case, and the failure is at the pivot or the step right after it.

## Open

- Cause steps (amendment 4) are not designed here.
