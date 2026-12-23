# Facts check, line 7 (L07-S01 to S08; S09 is lead C's, skipped)

Checked 2026-12-23. All cited pages opened. Result: 23 OK, 2 UNSUPPORTED (in part), 0 WRONG, 0 SECTION.

## Rules

| id | verdict | evidence (own words) | fix |
|---|---|---|---|
| K701 | OK | "Solution": the queue holds the message and senders are not held up while the service is unavailable. The "direct call fails" half is not said there; it is plain by definition. | none |
| K702 | OK | "Solution": the service works at its own pace. Growth when arrivals beat the rate is under "Problems and considerations"; the rest is arithmetic. Boundary: arrivals equal to rate leave the line unchanged. | none |
| K703 | UNSUPPORTED (part) | "Queue Overflow Behaviour" holds only the turn-away setting. That dropping the oldest is the default is said in the section before it. | `section`: "Default Max Queue Length Limit Behaviour" (same page, opened). The turn-away half stays under "Queue Overflow Behaviour"; name both if the field allows. |
| K704 | OK | Each group gets each message; one member of a group handles it. | none |
| K705 | OK | "Subscription overview": only later messages, unless retention and replay are used. | none |
| K706 | OK | "Message Delivery Semantics": position saved before the work, so a crash can lose it. | none |
| K707 | OK | Same section: work first, save after, so a crash can repeat it. | none |
| K708 | OK | Heading exists; one transaction means both or neither. | none |
| K709 | OK | "Problems and considerations": expiring records too early lets duplicates back in. Timing from the write is the game's own choice. | none |
| K710 | OK | "Main Concepts and Terminology": same key, same partition. The "count unchanged" limit is backed by K712's page. | none |
| K711 | OK | Order is promised per partition only; nothing is promised across. | none |
| K712 | OK | "Modifying topics": the modulo mapping changes, old data is not moved, order can suffer. | none |
| K713 | OK | Each partition goes to exactly one member; idle extras follow from that. | none |
| K714 | OK | Same section: a failed member's partitions move to others in the group. | none |
| K715 | UNSUPPORTED (part) | "Offsets and Consumer Position" holds "recover to the committed offset". It does not say each group keeps its own, and it calls the committed position the "last offset stored". | `section`: "Manual Offset Control" (same page, opened) states next-record and takeover. For per-group: kafka-design-4-4 "Consumer Position" (opened), or Kafka 4.4 https://kafka.apache.org/44/implementation/distribution/ "Consumer Offset Tracking" (opened). |
| K716 | OK | "1. Publisher" (rule 1.1): never more than asked. "At once" is the game's choice. | none |
| K717 | OK | "3. Subscription" (rule 3.8): requests add. | none |
| K718 | OK | "Channel Prefetch Setting (QoS)": stops at the limit, resumes on confirm. | none |
| K719 | OK | Multiple flag covers all outstanding up to the named one. | none |
| K720 | OK | Hidden from delivery; visible again if not deleted. | none |
| K721 | OK | "Using policies for dead-letter queues": receive cap, then moved. | none |
| K722 | OK | "Motivation": either write can fail alone, both directions. | none |
| K723 | OK | One transaction; a separate service reads committed rows and sends. | none |
| K724 | OK | "Using an outbox table" (under "Sample code"): row deleted only after the queue answers success. | none |
| K725 | OK | "Issues and considerations": duplicates possible; consumer must be idempotent. | none |

Note: the Kafka design page does have the "Message Delivery Semantics" heading (seen in its HTML). Some markdown fetchers drop it.

## Game simplifications

| rule | marked | clear to player | against source |
|---|---|---|---|
| K709 timed from write | yes (rule) | yes: board "Timed from", "A skipped copy saves nothing" | no |
| K713 even shares | yes (rule, card "here") | yes: board "Sharing: as even as can be" | no |
| K716 source sends at once | yes (rule); card S06 point 2 does not say "here" | yes: board "Source sends: the moment it may" | no |
| K718 refill at once, oldest first | yes (rule); card S06 point 4 does not say "here" | yes: board "New ones are sent: at once, oldest first" | no |
| K720 one worker, earliest visible | yes (rule, card) | yes: board "Worker takes: first sent in view" | no |

## Cases and boards with a problem

1. **outbox-reach cannot be solved on three cases.** `systems-metro/game/src/play/trace/index.js` (lines 117-119) blocks Run until every order has moved at least once. The right answer is "stays at App" (`["app"]`) for outbox-reach-02 Order 1, outbox-reach-05 Order 2 and outbox-reach-07 Order 1, and for replay seeds with those faults. Fix: let this family run with an unmoved order, or start each trace one step before App. Found by reading the code; not run in a browser.
2. **outbox-order lacks a rule.** After a refused send the answer expects the row to be read again (read, send, read, send). Neither card S08 nor the board says so; read, send, send is a fair reading. Hits cases 01, 04, 08, 09. Fix, card S08 point 4: "A relay reads committed rows and sends them. A row stays until the broker accepts it, and each new try reads it again."
3. **group-share: does a stopped member "hold none"?** The dial says "with none" and the answer leaves stopped members out; nothing says so. Hits cases 01, 05, 06, 08, 09. Fix: add a board fact "Stopped member: not counted".
4. **offset-resume ask** ("Tap the records its replacement handles a second time") implies there is at least one. The answer is empty in case 02 and in one part of 07 and 08. Fix: "Tap any records ...". Same for the two-group ask.

## Card points

- All points are backed by a rule listed on their card.
- S01 point 3 says "up to its limit" just before point 4's size "limit". Use "up to its rate".
- S04 diagram links "even keys" and "odd keys" give pp-04 (two partitions) away. Optional: label them "remainder 0" and "remainder 1" (still direct, but it is the rule).

## Answers given away

No `ask`, label or card point states a tempting case's answer, apart from the S04 diagram above. Case `note`s name the trap, but the real templates do not show them (only the stand-in `ui/stub-play.js`, line 47, does).

## Station titles and goals

- L07-S03 goal "Say how many times a message can arrive under each guarantee" does not match the boards, which ask how often the work gets done. Suggest: "Say how often a message's work gets done when a worker crashes."
- Others: no inaccuracy found.

## Hand cases

A boundary and a mistake case per family (15 families) were worked before opening `expected.json`: qs-03, qs-04, qs-08; qo-03, qo-04, qo-10; fc-03, fc-04; ac-03, ac-04; dd-02, dd-04; pp-03, pp-04, pp-08; ok-03, ok-05; group-share 01, 02, 04, 05; offset-resume 02, 03, 07; demand-credit 02, 03; prefetch-window 02, 03, 07; dead-letter 02, 03; retry-order 02, 03; outbox-order 02, 03, 04; outbox-reach 01, 02, 04, 05, 07. All match, with two caveats: group-share needed a guess (item 3), and outbox-order-04 needed a guess (item 2).

Not checked: the other cases one by one, replay seeds, and the screens in a browser.
