# Fact review: line L12 (2026-12-23)

Scope: stations S01 to S08, rules K1201 to K1230, the 14 families. L12-S08 cause steps left out (they wait for the owner).

## Rules (29 OK, 1 UNSUPPORTED, 0 WRONG, 0 SECTION)

| Id | Verdict | Evidence | Fix |
|---|---|---|---|
| K1201 | OK | "Modular Monoliths": one application, no extra deployment units, enforced boundaries inside. | none |
| K1202 | OK | "Isolating Dependencies": a component is reached only through what it makes public. | none |
| K1203 | OK | Same section: each component owns its data; reaching across is a violation. | none |
| K1204 | OK | "Microservice Architecture": calls between services cross the network, slower and less reliable. The direct call inside one app is stated under "Advantages of Monolithic Systems" on the same page. | none |
| K1205 | OK | Opening section: private data store per service, no direct access by others. | none |
| K1206 | OK | Same section, note: one database server is fine, a shared schema or tables is not. | none |
| K1207 | OK | "Approaches to managing data": one service is the source of truth, copies lag. | none |
| K1208 | OK | Same section: constant exchange between two services means merge or redraw. | none |
| K1209 | OK | The waiting calls are chosen because the caller needs each reply. | none |
| K1210 | OK | "Synchronous versus asynchronous messaging", failure isolation. | none |
| K1211 | OK | Same section: waiting on a chain adds delay; not waiting lets the reply go sooner. | none |
| K1212 | OK | "Defining a Service": pods matching the selector are tracked in EndpointSlices. | none |
| K1213 | OK | "Readiness probe": a failing pod is removed from the EndpointSlices of its Services. | none |
| K1214 | OK | "Challenges", load balancing: a stable service IP, traffic forwarded to a pod. | none |
| K1215 | OK | "A/AAAA records" (Services): normal resolves to the cluster IP, headless to pod addresses. Statement leaves out that only listed pods are given, see S04 below. | see card S04 |
| K1216 | OK | "Topics and subscriptions": each subscription gets the published message. | none |
| K1217 | OK | "Subscription filters": default takes all, a filter takes a subset. | none |
| K1218 | OK | "Topics and subscriptions": subscriptions support competing consumers. | none |
| K1219 | OK | "Solution": messages are kept for an offline subscriber; others are not affected. | none |
| K1220 | OK | "Solution": commands update, queries never alter. | none |
| K1221 | OK | "Separate models in a single data store": validation and domain logic on the write side. | none |
| K1222 | OK | "Problems and considerations": separate stores can serve stale reads. | none |
| K1223 | OK | "Solution": state comes from replaying the entity's stream. | none |
| K1224 | OK | "Problems and considerations": no edits; undo by a compensating event. | none |
| K1225 | OK | Same section: latest snapshot, then only later events. | none |
| K1226 | OK | "Pattern advantages": append rejected if the stream changed; reload and retry. | none |
| K1227 | UNSUPPORTED | "Understanding and visualizing concurrency" supports one request per environment, reuse or new. It does not say that the platform runs the servers. | Delete "The platform runs the servers." and end the statement "... if none is free a new one is started, which takes extra time first." Add source `aws-lambda-intro` (`https://docs.aws.amazon.com/lambda/latest/dg/welcome.html`) and rule K1231 (fact, simplified, section "What is AWS Lambda?"): "With serverless functions you do not set up or manage servers: the platform does that and scales the function." Add K1231 to S08 `card.rules`. |
| K1228 | OK | "Understanding reserved concurrency and provisioned concurrency": out of concurrency means throttling. | none |
| K1229 | OK | "Lambda Event Functions Pricing": per request plus GB-seconds by allocated memory. | none |
| K1230 | OK | "Shutdown phase": environments are reused, and terminated every few hours. | none |

## Card points with a problem

| Card | Problem | Fix |
|---|---|---|
| S04 point 5, K1215 | Neither says that a headless name gives only listed (ready) instances. nti-05, nti-06 and seeds depend on it. The DNS page words it as all selected pods, so a player can fairly go to the failing Pod A. | Point: "A headless service has no virtual address. DNS gives the addresses of the listed instances and the caller picks one." K1215: "... DNS answers with the addresses of the listed instances, and the caller picks one." |
| S08 point 2 | "which adds delay" is in no rule on the card. | The K1227 change above. |
| S08 point 1 | "the platform runs the servers" rests on the unsupported sentence. | K1231 above. |
| S01 point 1 (minor) | "change with less risk to the rest" is in no rule on the card. | "A monolith is one application shipped as one unit. A modular monolith also has boundaries inside it, between its modules." |
| S02 point 1 (minor) | "change without breaking the others" is in no rule on the card. | "Service boundaries decide which service holds which data: each service keeps its own." |
| S05 point 1 (minor) | "without knowing who cares" is in no rule on the card. | "Events let one service announce that something happened, and each subscription gets its own copy." |
| S07 point 1 (minor) | "see how it got here" is in no rule on the card. | "Event sourcing keeps every change made to a thing, and rebuilds its current state from them." |

All other points are backed by a rule on their card.

## Cases

All hand answers (every case in the 14 families, worked before `expected.json` and `solve.js` were opened) match `expected.json`. All 24 `cqrs-route` pool items sit in the right list. All 12 `must-wait` pool items were read.

| Case | Problem | Fix |
|---|---|---|
| must-wait `trap-important`, and seeds with an unshown "Bank: transfer" (449 of 2000) | A second answer is defensible: nobody hands out a seat before the money moves, so "wait" for the transfer. The board never says that work the reply does not show may finish later. | Add the fact `{ "label": "Work not in the reply", "value": "can finish later" }` in `board()` of `must-wait/solve.js` and in every case board. |
| read-lag, all cases (minor) | Fact "Change lands there": "there" has no clear referent after "Read at". | Label: "A change reaches the read store". |
| boundary-breaks, all cases (minor) | "Shop: Bill.charge" never says it is a call. | Label calls "Shop calls Bill.charge". |
| replay-state `down-to-zero`, `same-value-twice` (minor) | Notes give part of the answer (`c-lines.md` point 3). | Note for both: "A short stream of bookings and returns." |

No other case has a missing fact or a second answer. No seed gives `event-fanout` two running instances on one subscription.

## Station titles and goals

None inaccurate (`data/curriculum.json`).

## Level 1

Seeds 0 to 99 at level 1, all 14 families: `solve` equals the oracle on every seed. `node tests/d/check.mjs --line L12 --seeds 100`: 0 failures.

## Limits

No board was run in a browser; "what the screen shows" was judged from `family.json` and the case boards.
