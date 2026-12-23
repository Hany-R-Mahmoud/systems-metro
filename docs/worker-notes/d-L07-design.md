# Line 7, Message Line: family designs

Rules are in `content/knowledge/L07.json` (K701 to K725). L07-S09 belongs to lead C. `titles.json` corrects the goal of S04 ("across partitions" read as one order over all partitions).

| Station | Families (step order) | Template |
|---|---|---|
| S01 | `queue-spike`, `queue-outage` | dial, mark |
| S02 | `fanout-count` | dial |
| S03 | `ack-crash`, `dedup-window` | sort, mark |
| S04 | `partition-pick`, `order-kept` | sort, mark |
| S05 | `group-share`, `offset-resume` | dial, mark |
| S06 | `demand-credit`, `prefetch-window` | dial, mark |
| S07 | `dead-letter`, `retry-order` | trace, order |
| S08 | `outbox-order`, `outbox-reach` | order, trace |

Suggested split: writer 1 takes S01 to S04 (7 families), writer 2 takes S05 to S08 (8 families).

## Common points

- An `ask` says what to do on the board and never states the deciding rule. Card, `facts` and `strips` together must show everything needed, game assumptions included.
- A case `note` is author text and never a hint. The first case in `cases.json` is a plain one, not the boundary.
- Dials differ between levels in some families: keep them in the case as `dials: [{id, label, start}]` and bind with `$each`. `start` never equals the answer.
- "Parts" families always use `parts`, also with one part, so the answer shape is `{"parts": [...]}`.
- Where a station card and a step draw the same thing, use the card's node ids, pieces and labels.
- One right answer per case. No family needs `accepts`.

## Where each rule comes from

| Rule | Source, section | Pointer |
|---|---|---|
| K701 | azure-load-leveling, Solution | tasks not delayed when the service is unavailable |
| K702 | same (also Problems and considerations) | own pace; queue grows when arrivals outrun it |
| K703 | rabbitmq-maxlength, Queue Overflow Behaviour | drop-head default, reject-publish |
| K704 | kafka-consumer-3-9, Consumer Groups and Topic Subscriptions | one process per group gets each message |
| K705 | gcp-pubsub-subscriptions, Subscription overview | only messages published after creation; replay is extra |
| K706, K707 | kafka-design-4-4, Message Delivery Semantics | save position before or after processing |
| K708 | azure-idempotent-consumer, Commit the processed key and the side effects atomically | marker and work in one transaction |
| K709 | same, Problems and considerations | records deleted too early let duplicates back |
| K710, K711 | kafka-intro, Main Concepts and Terminology | same key same partition; order per partition |
| K712 | kafka-ops-4-4, Modifying topics | hash mod count changes; data not moved |
| K713, K714 | kafka-consumer-3-9, Consumer Groups and Topic Subscriptions | exactly one consumer per partition; reassigned on failure |
| K715 | same, Offsets and Consumer Position | committed position is where a restart resumes |
| K716 | reactive-streams-1-0-4, 1. Publisher (rule 1) | onNext total never above requested |
| K717 | same, 3. Subscription (rule 8) | request registers additional demand |
| K718 | rabbitmq-confirms, Channel Prefetch Setting (QoS) | delivery stops at the prefetch count |
| K719 | same, Acknowledging Multiple Deliveries at Once | multiple covers all tags up to the given one |
| K720 | aws-sqs-visibility, Setting and adjusting the visibility timeout | starts at delivery; visible again if not deleted |
| K721 | aws-sqs-dlq, Using policies for dead-letter queues | maxReceiveCount before the move |
| K722 | aws-outbox-pattern, Motivation | one write fails, the other does not |
| K723 | same, Using an outbox table with a relational database | same transaction; another service reads and sends |
| K724 | same, Using an outbox table (sample code) | rows deleted only after the queue answers success |
| K725 | same, Issues and considerations | duplicates; consumer should be idempotent |

## S01

### `queue-spike` (dial; K702, K703)
- Decide: how long the line gets and what is left after uneven arrivals.
- Ask: "Set the longest the line gets and how many still wait at the end." Level 1 adds "and how many are lost".
- Case: `rate` (worker, per second), `arrivals` (5 or 6 numbers, 0 to 12), `limit` (null at level 0), `dials`.
- Method: `line = 0`. Per second `line = max(0, line + a - rate)`; with a limit, anything above it adds to `lost` and the line is cut to the limit. Answer: `longest` (largest end-of-second line), `left`, and at level 1 `lost`.
- View: facts "Worker finishes" "4 a second", "Queue holds" "no limit" or "6", "Counted" "at the end of each second"; strip "Arriving, second by second" (`label` the number, `sub` "sec 1").
- Example: rate 4, arrivals 2, 9, 8, 1, 0: line 0, 5, 9, 6, 2. Answer longest 9, left 2.
- Seed varies: rate, arrivals, limit.
- Boundary: a second with `line + a` equal to `rate`. Each level 0 case has a quiet second before a burst.
- Tempting mistake: total arrivals minus rate times seconds (20 - 20 = 0), banking the quiet seconds.
- Level 1: a queue limit below the unlimited longest line, so something is lost; third dial "Lost".

### `queue-outage` (mark; K701, K703)
- Decide: which jobs the worker ever does when it stops for a while.
- Ask: "Tap every job the worker ends up doing."
- Case: `path` (`queue` or `direct`), `events` (job ids `J1`..., `down`, `up`; every `down` has a later `up`), `limit`, `full` (`drop-oldest` or `refuse-new`).
- Method: a job sent while up is done. While down: `direct` loses it; `queue` holds it, and with `limit` already waiting either drops the oldest or refuses the new one. At `up` all waiting jobs are done.
- View: facts "Jobs go" "through a queue" / "straight to the worker", "Queue holds" "2 waiting" / "no queue", "When full" "oldest is thrown out" / "new job is turned away", "Worker back" "clears the line at once"; strip of jobs and "Stops" / "Back"; items are the jobs.
- Example: queue, limit 2, drop-oldest, J1, down, J2, J3, J4, up, J5: done J1, J3, J4, J5. With refuse-new: J1, J2, J3, J5. Direct: J1, J5.
- Seed varies: path, job count (up to 8), where the outage sits, limit, policy.
- Boundary: exactly `limit` jobs arrive during the outage, so all are kept.
- Tempting mistake: every queued job survives; or the wrong end is dropped.
- Level 1: two outages, limit 1 or 2, at least one overflow.

## S02

### `fanout-count` (dial; K704, K705)
- Decide: how many messages each subscribing service handles.
- Ask: "Set how many messages each service handles, all its workers together."
- Case: `published` (6 to 20), `services` `[{id, name, workers, after}]` (2 or 3; `after` = messages already published when it subscribed), `dials`.
- Method: `published - after` per service. Workers do not change it.
- View: facts "Published" "12 messages", one fact per service such as "Email" "3 workers, from the start" / "1 worker, joins after 4"; dials "Email handles" (0 to 80).
- Example: 12 published; Email 3 workers after 0, Billing 1 after 4, Search 2 after 0: 12, 8, 12.
- Seed varies: published, number of services, workers, join points.
- Boundary: a service that joins after the last message handles 0.
- Tempting mistake: one copy per worker (36), or splitting the messages between services.
- Level 1: 4 services, one of them joining after the last message in every case, plus a dial "Handled in all" (the sum).

## S03

### `ack-crash` (sort; K706, K707, K708)
- Decide: how often each message's work gets done after a crash.
- Ask: "Put each message by how often its work gets done."
- Case: `messages` `[{id, order, dies, saves}]` (4 to 6); `order` `confirm-first` or `work-first`; `dies` `never`, `before` (before both steps), `between`, `after` (after both); `saves` (work-first only: saves the id with the work).
- Method: `never`, `before`, `after` give once. `between`: confirm-first gives never; work-first gives twice, or once if `saves`. A new worker takes any unconfirmed message and does not die.
- View: bins `never` "Never done", `once` "Done once", `twice` "Done twice"; one fact per message, such as "M1" "confirm, then work; dies between" / "work and save id, then confirm; dies between"; items "M1"...
- Example: M1 confirm-first between: never. M2 work-first between: twice. M3 work-first before: once. M4 confirm-first after: once. M5 work-first saves, between: once.
- Seed varies: count, order, moment, saves.
- Boundary: death after both steps is once in either order.
- Tempting mistake: every crash of a confirm-first worker loses the message; a confirmed step order is exactly once.
- Level 0: no `saves`; both orders appear with `between`. Level 1: 6 messages, a `between` with `saves` and one without.

### `dedup-window` (mark; K708, K709)
- Decide: which deliveries are really processed when saved ids expire.
- Ask: "Tap every delivery whose work actually gets done."
- Case: `keep` (minutes), `deliveries` `[{id, msg, at}]` (5 to 8, `at` rising).
- Method: a delivery is skipped if its `msg` has a record with `at - recorded < keep`; otherwise it is done and `recorded = at`. A skip changes nothing. Never generate a gap of exactly `keep`.
- View: facts "Saved id kept" "10 min", "Timed from" "when it was saved", "Every run" "succeeds"; strip "Deliveries" (`label` msg, `sub` "6 min"); items "A at 6 min".
- Example: keep 10; A 0, B 2, A 6, A 13, B 15, A 17: done A0, B2, A13, B15.
- Seed varies: keep, message letters, times.
- Boundary: gaps of `keep - 1` and `keep + 1`.
- Tempting mistake: a handled id is skipped for ever; or a skipped copy renews the record (would skip A13).
- Level 1: `keep` 4 to 6, every case has a late copy done again and a skip that renewal would have changed.

## S04

### `partition-pick` (sort; K710, K712)
- Decide: which partition each message goes to.
- Ask: "Put each message in the partition it goes to."
- Case: `parts` `[{label, count, messages: [{id, key}]}]` (level 0 one part; 4 to 8 messages), `bins` = the largest count (2 to 5).
- Method: `key mod count`.
- View: facts "Partitions" "3" (level 1: "Before" "3", "After" "5"), "Numbered" "from 0"; bins "Partition 0"...; items "M1: key 14". The division itself is on the card.
- Example: count 3, keys 7, 9, 4, 12, 7: 1, 0, 1, 0, 1.
- Seed varies: count, keys.
- Boundary: a key the count divides exactly goes to 0.
- Tempting mistake: dealing messages in turn by arrival. A level 0 case never matches that dealing.
- Level 1: parts "Before" and "After" with more partitions and shared keys; at least one key moves and one stays.

### `order-kept` (mark; K710, K711, K712)
- Decide: which pairs are sure to be read in the order sent.
- Ask: "Tap each pair that is sure to be read in the order it was sent."
- Case: `count` (2 to 4), `grow` (`{after, to}` or null), `messages` `[{id, key}]` (4 to 6), `pairs` (5 or 6, earlier first).
- Method: a message's partition is `key mod count`, or `key mod to` if it is sent after message number `after`. A pair is sure exactly when both partitions are equal, whatever the keys.
- View: facts "Partitions" "3", "Later" "5, after M3" / "no change"; strip "Sent in this order" (`label` "M1", `sub` "key 7", and a "+2 parts" item where it grows); items `M1-M3` "M1 then M3".
- Example: count 3, to 5 after M3; keys M1 7, M2 5, M3 4, M4 7, M5 4; partitions 1, 2, 1, 2, 4. Of M1-M3, M1-M2, M1-M4, M2-M4, M3-M5 the sure ones are M1-M3 and M2-M4.
- Seed varies: count, growth, keys, pairs.
- Boundary: one key on both sides of a growth that still lands in the same partition is sure.
- Tempting mistake: same key is always sure and different keys never are.
- Every case has at least one sure and one unsure pair. Level 1: every case grows and has a same-key pair that moves, a same-key pair that stays and a different-key sure pair.

## S05

### `group-share` (dial; K713, K714)
- Decide: the most partitions one member holds, and how many members hold none.
- Ask: "For each group, set the most partitions one member holds, and how many members hold none."
- Case: `partitions` (2 to 12), `groups` `[{id, name, members, stopped}]` (2), `dials`.
- Method: `m = members - stopped`; `busiest = ceil(partitions / m)`; `idle = max(0, m - partitions)`. Each group alone.
- View: facts "Partitions" "6", "Search group" "4 members", "Audit group" "9 members, 1 stopped"; dials "Search: most held", "Search: with none".
- Example: 6 partitions; Search 4: 2 and 0. Audit 9 with 1 stopped: 1 and 2.
- Seed varies: partitions, members, stopped.
- Boundary: members equal to partitions: 1 and 0.
- Tempting mistake: the two groups split the partitions between them; extra members share a partition.
- Level 1: up to 24 partitions, each group loses a member, one group still has more members than partitions.

### `offset-resume` (mark; K704, K707, K715)
- Decide: which records a replacement processes a second time.
- Ask: "A member of this group dies. Tap the records its replacement handles a second time."
- Case: `records` (8 to 12, offsets from 0), `groups` `[{name, committed, done}]` (`done` = last offset finished, at least `committed - 1`), `parts` = the groups that lose a member.
- Method: offsets `committed` to `done`, both included. `done = committed - 1` gives none.
- View: items `r0`... labelled "0"...; facts "Mail committed" "4", "Mail finished up to" "6", and the same for "Audit"; part label "Mail group".
- Example: Mail committed 4, done 6: 4, 5, 6.
- Seed varies: record count, commits, progress, which group.
- Boundary: nothing finished past the commit: empty answer.
- Tempting mistake: reading the committed offset as the last finished record (5, 6); using the other group's numbers.
- Level 1: two parts, one per group, one of them with an empty answer in every case.

## S06

### `demand-credit` (dial; K716, K717)
- Decide: how much has been sent and what waits.
- Ask: "Set how many items have been sent and how many wait at the source."
- Case: `events` `[{kind: "ask" | "ready", n}]` (5 to 8), `dials`.
- Method: `asked` = sum of asks, `ready` = sum of ready; `sent = min(asked, ready)`, `held = ready - sent`, `owed = asked - sent`.
- View: facts "At the start" "nothing asked or ready"; strip "What happens, in order" (`label` "Asks 3" / "Gets 5", `sub` "receiver" / "source"); dials "Sent so far", "Waiting at source".
- Example: asks 3, gets 5, asks 2, gets 1, gets 4, asks 1: asked 6, ready 10, sent 6, held 4.
- Seed varies: order and size of events.
- Boundary: asked equals ready: nothing held, nothing owed.
- Tempting mistake: each ask replaces the one before; the source sends everything it has. Every case has an ask made while earlier demand is unfilled.
- Level 1: 8 to 12 events and a third dial "Asked, not yet sent".

### `prefetch-window` (mark; K718, K719)
- Decide: which messages the receiver holds unconfirmed after some confirmations.
- Ask: "Tap the messages the receiver now holds unconfirmed."
- Case: `limit` (2 to 5), `total` (6 to 10), `confirms` `[{id, all}]` (1 to 3, each names a held message).
- Method: held = the first `limit` messages. Per confirmation remove `id`, or with `all` every held message up to `id`; then refill from the queue, oldest first, up to `limit`.
- View: facts "Unconfirmed limit" "3", "In the queue" "M1 to M8"; strip "Confirmations, in order" ("M2" sub "that one", "M4" sub "and earlier"); items `M1`...
- Example: limit 3, total 8: holds 1, 2, 3. Confirm M2: 1, 3, 4. M3 and earlier: 4, 5, 6.
- Seed varies: limit, total, confirmations.
- Boundary: the queue runs out, so fewer than `limit` are held.
- Tempting mistake: "M3 and earlier" frees only M3; nothing new arrives until the whole batch is confirmed.
- Level 1: every case has an "and earlier" confirmation and ends with the queue empty.

## S07

### `dead-letter` (trace; K720, K721)
- Decide: each message's path through hand-outs to done or dead letters.
- Ask: "Move each message through every hand-out and return until it comes to rest."
- Case: `tries` (2 to 4), `parts` `[{label, fails}]` (2; `fails` = hand-outs that fail before one would work).
- Method: if `fails < tries`: `queue`, then `worker, queue` repeated `fails` times, then `worker, done`. Else: `queue`, then `worker, queue` repeated `tries` times, then `dlq`.
- View: nodes `queue`, `worker`, `done`, `dlq` as on the S07 card; links queue-worker, worker-done, queue-dlq; start `queue`; facts "Receive limit" "3", "Message A" "fails 2 times, then works", "Message B" "fails every time".
- Example: tries 3, fails 2: queue, worker, queue, worker, queue, worker, done. Fails every time: queue, worker, queue, worker, queue, worker, queue, dlq.
- Seed varies: tries, fails.
- Boundary: `fails = tries - 1` (works on the last hand-out) and `fails = tries`.
- Tempting mistake: the limit counts retries after the first hand-out.
- Level 1: tries 2, three messages, both boundaries in every case.

### `retry-order` (order; K720, K721)
- Decide: the order in which messages get done while others wait hidden.
- Ask: "Put the messages in the order they get done. Leave out any that never do."
- Case: `tries` (2 or 3), `hide` (2 to 5 s), `messages` `[{id, fails}]` (4 to 6), all queued at second 0.
- Method: clock from 0, one hand-out per second. At each second, first remove (to dead letters) every visible message already handed out `tries` times. Then take the earliest-sent visible message: if this hand-out number is above `fails` it is done, else it is visible again at `now + hide`. Add 1 s. Visible means `now >= visibleAt`.
- View: tiles = all messages (dead ones stay unused); facts "One try takes" "1 s", "A failed one hides" "3 s from hand-out", "Receive limit" "3"; strip "Sent in this order" (`label` "M1", `sub` "fails 1x").
- Example: tries 3, hide 3, fails M1 1, M2 0, M3 5, M4 0, M5 0: M2 at second 1, M1 at 3, M4 at 4, M5 at 6; M3 never. Answer M2, M1, M4, M5.
- Seed varies: tries, hide, fails.
- Boundary: `fails = tries - 1` gets done, `fails = tries` never does.
- Tempting mistake: a failed message is retried at once, or goes behind all the others.
- The answer is never the send order. Level 1: tries 2, 5 or 6 messages, both boundaries.

## S08

### `outbox-order` (order, `repeat: true`; K723, K724, K725)
- Decide: the steps that really happen, in order, with crashes and refusals.
- Ask: "Tap every step that happens, in order. A stopped relay starts again."
- Case: `app` (`none`, `before-commit`, `after-commit`), `readStops` (0 or 1), `refused` (0 to 2), `sendStops` (0 to 2); the last three sum to at most 3, and are 0 with `before-commit`. `replay` says "fixed".
- Method: `write-order, write-event`; stop here if `before-commit`; `commit`; then `read` once per `readStops`; then `read, send` once per `refused`; then `read, send` once per `sendStops`; then `read, send, clear`. `after-commit` changes nothing.
- View: tiles `write-order` "Save order row" (database), `write-event` "Save event row" (database), `commit` "Commit" (database), `read` "Relay reads row" (worker), `send` "Send to broker" (queue), `clear` "Remove the row" (database), `app-send` "App sends event" (service, never used). Facts: "App writes" "order row, then event row"; "App stops" "never" / "before commit" / "right after commit"; then the faults in order: "1. Relay stops" "after a read, before sending, once", "2. Broker refuses" "the next 2 sends", "3. Relay stops" "after an accepted send, once" (each "no" when 0).
- Example: refused 1, sendStops 1: write-order, write-event, commit, read, send, read, send, read, send, clear.
- Boundary: stop before commit leaves only the two writes; stop right after commit changes nothing.
- Tempting mistake: the row is removed before the send is accepted; the app sends the event itself.
- Level 1: at least two relay or broker faults in every case.

### `outbox-reach` (trace; K722, K723, K724)
- Decide: where a new order and its news really get to.
- Ask: "Trace each new order to every place it really reaches, in the order it gets there."
- Case: `parts` `[{label, design, fault}]` (2). `design`: `outbox`, `save-send` (app saves, then sends), `send-save`. `fault`: `none`, `app-dies` (right after its first lasting step), `db-rejects` (the write, or the whole transaction), `broker-late` (refuses the first send).
- The app stops at the first error and does not retry; the outbox relay retries. The token moves only to where a write is kept or a message accepted (through the relay or back through the app to get there).

| fault | outbox | save-send | send-save |
|---|---|---|---|
| none | app, db, relay, broker | app, db, app, broker | app, broker, app, db |
| app-dies | app, db, relay, broker | app, db | app, broker |
| db-rejects | app | app | app, broker |
| broker-late | app, db, relay, broker | app, db | app |

- View: nodes `app` "App", `db` "Database", `relay` "Relay", `broker` "Broker" as on the card, plus the link app-broker; start `app`; facts "Order 1" "outbox; app dies after first save" and so on, "App on an error" "stops", "Outbox relay" "tries again".
- Example: outbox with app-dies: app, db, relay, broker. Save-send with app-dies: app, db.
- Seed varies: design and fault per part.
- Boundary: outbox with db-rejects: nothing leaves the app.
- Tempting mistake: an app crash after the outbox commit loses the message.
- Level 1: three parts, all three designs, each with a fault.
