# Originality check: line L07

Checked: 177 sentences (76 rule, 48 card, 13 source summaries, 1 station goal, 18 family asks, 21 family notes). Family labels and fact values were read by eye. L07-S09 was not checked (lead C).
Sources opened: all 13 in the knowledge file.
Method: read against the fetched text by eye. No machine word-run match.
Result: 25 flags, 0 strong, 25 mild. 16 are in `content/knowledge/L07.json`, 9 are in cards. No diagram, family ask or family note flagged.

"Too close to" gives the place in the source and describes its frame in this reviewer's words.

## Flags (where: `K7xx` and summaries are in the knowledge file, `S0x` are cards)

| Mark | Where | Our text | Too close to | Replacement |
|---|---|---|---|---|
| mild | summary `azure-load-leveling` | A queue as a buffer between senders and a service that works at its own pace. | Azure load leveling, first sentence: same "queue as buffer between X and a service" frame | Work waits in a queue until the receiving service, at whatever speed it manages, gets to it. |
| mild | K701 statement, sentence 1 | A sender that puts work on a queue can carry on while the worker is down: the message waits there until the worker takes it. | Azure load leveling, first benefit and Solution: sender can keep posting while the service is unavailable; the queue stores the message until it is fetched | A stopped worker does not stop a sender that uses a queue; the queue holds each job until the worker takes it. |
| mild | K705 statement, sentence 1 | A new subscription receives only what is published after it was made. | Pub/Sub subscription overview, second sentence: only messages published after the subscription is created reach subscribers | Nothing sent before a subscription existed arrives on it. |
| mild | S02 point 4 | A subscription receives only what is published after it is made. | Same sentence as K705 | Messages sent before a subscription existed never arrive on it. |
| mild | K707 statement, sentence 2 | Nothing goes missing, but finished work can be repeated: at-least-once. | Kafka 4.4 design, Message Delivery Semantics, at-least-once bullet: never lost, but may come again | So no job is lost, and the price is that a finished one may run a second time: at-least-once. |
| mild | K708 statement, sentence 2 | If the transaction did not commit there is no record, and the work is rightly done again. | Azure Idempotent Consumer, atomic commit section: no marker since the transaction did not complete, so reprocessing is safe | A transaction that never committed leaves nothing saved, so running the work on the next delivery is correct. |
| mild | K710 statement, sentence 2 | Messages that carry the same key go to the same partition while the number of partitions stays the same. | Kafka introduction, Main Concepts: events with one key are written to one partition | While a topic's partition count does not change, one key always lands in one partition. |
| mild | S04 point 2 | Messages with the same key go to the same partition while the number of partitions stays the same. | Same sentence as K710 | As long as the partition count holds, a key always lands in one partition. |
| mild | K711 statement, sentence 1 | A partition is read back in the order it was written. | Kafka introduction, Main Concepts: a partition's events are read in the order written | Readers of one partition get its messages oldest first. |
| mild | K712 statement, sentence 1 | When the partition comes from the key modulo the partition count, raising the count can send a key somewhere new. | Kafka 4.4 operations, Modifying topics: if data is placed by hash modulo count, the mapping changes as the count grows | Where a topic picks partitions by key modulo count, a bigger count may put a key elsewhere. |
| mild | K713 statement, sentence 1 | In one group each partition has exactly one reader, so members beyond the number of partitions read nothing. | Kafka 3.9 KafkaConsumer, Consumer Groups: every partition goes to exactly one consumer of the group | A group gives every partition to a single member, so any members left over after that read nothing. |
| mild | S05 point 2 | In a group each partition has one reader, shared out evenly here. If a member stops, the others take over. | Same passage as K713 | A group hands every partition to a single member, evenly in this game. If one stops, the rest take over. |
| mild | K714 statement | When a member of a group fails, the partitions it held are given to the members that remain in that group. | KafkaConsumer, Consumer Groups: the sentence on a failed process and reassignment of its partitions, words swapped | A failed member's partitions pass to the rest of its group. |
| mild | K715 statement, sentence 1 | The committed offset is the number of the next record to read after a restart. | KafkaConsumer, manual offset note: "committed offset should always be the offset of the next message" | A restart begins reading at the record whose number is the committed offset. |
| mild | S05 point 4 | The committed offset is the number of the next record a restarted or replacement member reads. | Same note as K715 | A restarted or replacement member begins reading at the record numbered by the committed offset. |
| mild | K716 statement, sentence 1 | A publisher never sends a subscriber more items in total than that subscriber has asked for. | Reactive Streams rule 1.1: total sent to a subscriber stays within the total that subscriber requested, same order of parts | Add up a subscriber's requests: the items a publisher sends it never number more than that. |
| mild | S06 point 1 | Backpressure keeps a fast sender from burying a slower receiver. | Reactive Streams, Goals, first paragraph: a quick data source must not swamp its destination | Backpressure means the receiver controls how much may come, however quick the sender is. |
| mild | K718 statement, sentence 1 | With a prefetch limit, the broker stops pushing once that many deliveries to a consumer are unconfirmed, and pushes more as confirmations free room. | RabbitMQ confirms, prefetch paragraph: at the configured count delivery stops until something is acknowledged | A prefetch limit caps the pushed messages a consumer may hold unconfirmed; at the cap the broker waits, and each confirmation opens space again. |
| mild | S06 point 4 | With a prefetch limit, a queue stops pushing at that many unconfirmed messages, and refills oldest first. | Same paragraph as K718 | A prefetch limit caps the unconfirmed messages a queue has pushed out; as space opens, the oldest waiting ones go first. |
| mild | K720 statement, sentences 1 and 2 | A received message stays queued but hidden for a set time from delivery. Not deleted by then, it can be received again. | SQS visibility timeout, opening paragraph and "Setting and adjusting": same two-step frame (stays but unseen; if not deleted in time, visible again) | Taking a message does not remove it: the queue keeps it out of sight for a set time counted from delivery. Unless deleted within that time, it may be handed out again. |
| mild | S07 point 2 | A delivered message is hidden for a set time. If it is not deleted by then, it can be taken again. | Same passage as K720 | Delivery hides a message for a set time. When that time ends, a message still undeleted may be taken again. |
| mild | K723 statement, sentence 2 | A separate process reads committed rows and sends them to the broker. | AWS transactional outbox, outbox table section: another service reads the table and sends on to the queue | The broker gets committed rows from a second process that reads them out of the table. |
| mild | S08 point 4 | A relay sends committed event rows to the broker, and removes a row only after the broker accepts it. | AWS transactional outbox, sample code text: sends the events and deletes them if the queue answers with success | A relay passes committed event rows to the broker. Each row stays until the broker has accepted it. |
| mild | K725 statement | An outbox can send the same event more than once, so whatever receives it should be safe to run again. | AWS transactional outbox, Issues, duplicate messages: may send repeats, so make the consumer safe to repeat | Handling an outbox event a second time should do no harm, since the same one may be sent again. |
| mild | S08 point 5 | The same event can be sent more than once, so whatever receives it must be safe to repeat. | Same bullet as K725 | A receiver must cope with repeats: handling one event a second time must do no harm. |

## Looked at, not flagged

- Diagrams S01 and S08 share the plain box order of the Azure and AWS figures (sender, queue, worker; app, database, relay, broker). Names and labels differ. Figures were not viewed, only their captions and nearby text.
- "Orders" feeding email and billing, and saving an order row with an event row, are stock teaching examples. Neither was traced to an opened source.
- The source example numbers were not reused (RabbitMQ delivery tags 5 to 8 with prefetch 4; Kafka's four partitions and two processes).

## Limits of this check

- Kafka design, Kafka operations, RabbitMQ confirms and Reactive Streams were read as extracted passages, not whole pages.
- KafkaConsumer (first 20,000 characters), RabbitMQ length limit, Kafka introduction, Azure Idempotent Consumer, SQS visibility and AWS outbox were cut off near the end.
