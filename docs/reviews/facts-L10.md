# Facts check: line 10

Checked at `7155bad` (slow-span finished, rolling-batches change included). Sources opened 2026-12-23 with Keenable.

Counts over 29 rules (K1001 to K1028 and K10): OK 20, WRONG 0, UNSUPPORTED 4, SECTION 5.
SECTION here also covers a heading that exists but does not hold the statement.

## Rules

| Id | Verdict | Evidence | Exact fix |
|---|---|---|---|
| K1001 | OK | "Reliability and metrics" defines metrics as numbers aggregated over a period (error rate, CPU use, request rate). "Keep nothing about one request" is marked as the game's. | none |
| K1002 | OK | "Logs" exists (under "Understanding distributed tracing"): a timestamped message, not necessarily tied to any request. | none |
| K1003 | OK | "Distributed traces": the path of one request through services, in spans. | none |
| K1004 | OK | "CloudWatch statistics definitions": average is sum over sample count. | none |
| K1005 | OK | Same heading (the page title) holds the percentile meaning ("lower than"). Nearest rank is not on the page; it is marked "The game uses". | none |
| K1006 | OK | "Aggregation": averages hide a long tail; 50th percentile is typical, high ones show the slow end. | none |
| K1007 | UNSUPPORTED | The CloudWatch page has nothing about adding counts per band. The method follows from nearest rank and is not marked as the game's. | Source `https://prometheus.io/docs/prometheus/latest/querying/functions/`, heading "`histogram_quantile()`" (opened: buckets are cumulative, the value is taken in the bucket the quantile falls into). Start the statement "In the game, with only a count...". |
| K1008 | OK | "What to Measure: Using SLIs": good events over total events. | none |
| K1009 | SECTION | "Reliability Targets and Error Budgets" does not give the formula. "100% minus the SLO" is under the next heading. 99.5% of 40,000 gives 200. | `section`: "What to Measure: Using SLIs" |
| K1010 | OK | "Objectives": lower bound ≤ SLI, so equal still meets it. | none |
| K1011 | OK | "2.1 Trace trees and spans" exists: tree, start and end, span id and parent id, root has no parent. | none |
| K1012 | OK | 2.1 gives the causal parent link. One call at a time is marked as the game's. Section 2.5.1 says real calls need not nest; the game's assumption excludes that, no contradiction. | none |
| K1013 | UNSUPPORTED | Section 2.1 has nothing on own time or on calls not overlapping. | Source `https://docs.logz.io/docs/user-guide/distributed-tracing/navigating-tracing/trace-graph/`, heading "What can I do in the Trace Graph?" (opened: self time is the span's duration without the time waiting on child spans). |
| K1014 | OK | "Symptoms Versus Causes": what is broken, and why. | none |
| K1015 | OK | "Tying These Principles Together": urgent, actionable, user-visible now or imminently; page on causes only when very definite and very imminent. | none |
| K1016 | OK | "Defining alerting rules": `for` waits from the first match and checks each evaluation. Once a minute and "equal is not above" are marked. | none |
| K1017 | OK | "Rolling Update Deployment" (Max Unavailable, Max Surge) holds both limits and both orders. | none |
| K1018 | SECTION | "Kubernetes takes no action on a stalled Deployment" is under "Failed Deployment", not "Rolling Back a Deployment". | `section`: "Failed Deployment" for the stalled rollout sentence (same page). "Rolling Back a Deployment" holds only the rollback itself; cite both if the field allows it. |
| K1019 | OK | "Amazon ECS blue/green service deployments workflow": new set, test traffic, shift, watch, rollback, then the old set is ended **or kept**, by configuration. | Mark the removal: "If all is well the game removes the old set." |
| K1020 | OK | "A Roll Forward Deployment Versus a Simple Canary Deployment": small share, compare, proceed or roll back. "Limited time" is in the chapter's opening. One-step finish is marked. | none |
| K1021 | OK | "Choose metrics": the value must move in proportion to the number of instances; a total request count does not work. | none |
| K1022 | OK | "Algorithm details": ceil of copies × ratio, tolerance 0.1. The page also holds scale-down for 5 minutes by default, which the game leaves out without saying. | Add "A signal within that range asks for the current count." Optionally say the game has no scale-down hold, and set `boundary` to "simplified". |
| K1023 | UNSUPPORTED | "Algorithm details" gives "largest wins" but not the minimum and maximum. | For the clamp: `https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/`, heading "Create the HorizontalPodAutoscaler" (opened: keeps between 1 and 10 replicas). |
| K1024 | SECTION | "Define target value" has the high target with a buffer. Warm-up is under "Define instance warmup time", and there it means "not counted in the group's metrics". The source does not link the buffer to warm-up. | `section`: "Define target value" and "Define instance warmup time". Statement: "A newly started machine takes time before it counts. A target is set as high as possible while leaving room for a sudden rise. In the game..." |
| K1025 | OK | "Calculations" (under "One Machine") multiplies a rate by 86,400 seconds a day. | none |
| K1026 | UNSUPPORTED | "Calculations" gives one day's volume only; nothing multiplies by days kept or copies. | Source `https://aws.amazon.com/blogs/big-data/best-practices-for-configuring-your-amazon-opensearch-service-domain/`, heading "Determining storage size" (opened: daily data × (replicas + 1) × days kept, with an overhead factor the game ignores). |
| K1027 | SECTION | The bytes to bits sums (20 MB/sec = 160 Mbps) are under "LogJoiner". "Calculations" has no bits. | `section`: "LogJoiner" |
| K1028 | SECTION | "Perform capacity planning" is a bold list item, not a heading. Its example plans for N+2, more than the peak needs; "covering it exactly is enough" is marked as the game's. | `section`: "Preventing Server Overload". In `ruleSources`, the scope of `sre-cascading-failures` says K301 to K303; add K1028. |
| K10 | OK | `data/contract.md`, "Build Under Load model". Unchanged, as the brief asks. | none |

## Card points

Points not listed are backed by a rule on their card. No swapped names or numbers found.

1. S01 point 1: "without changing it" is in no rule, and reporting needs code in the system. Use: "A running system reports on itself, so you can ask what happened from the outside."
2. S02 points 3 and 4: only p90 has a place rule. `percentile-read` covers p50 and p95 with its board fact; `percentile-bucket` asks p95, p99 and p99.9 with no such fact, and "that many requests" points back to p90. Use:
   - "pN is the time N in 100 stay within, such as p90. Here: sort fastest first and take place N% of the count, rounded up."
   - "With counts per time band, add from the fastest band until you reach N% of all requests, rounded up: pN is in that band."
3. S04 point 1 rests on K1003, which is not in that card's `rules`. Add it.
4. S06 point 6: see `traffic-shift` below. Use: "Going back: if traffic moved, send it all to the old set first. Then remove the new set."
5. S07 point 3: a player lacks what a signal within 10% proposes. In `scale-09` the key is 7; reading "changes nothing" as "proposes nothing" gives 3. Seeded level 1 tests this too. Use: "Wanted = machines now × reading ÷ target, rounded up. A reading within 10% of its target proposes the machines running now."
6. S07 point 5: the game assumption is not marked. Use: "Here new machines serve nothing until ready, so a target should leave room for a sudden rise."
7. S07 point 6 is backed (K10) but no S07 board needs it.
8. S08 point 5: mark the assumption. "... rounded up. Here a part that just covers the peak is big enough."

## The game's own assumptions

| Assumption | Marked in rule | Clear to the player | Against its source |
|---|---|---|---|
| Nearest rank (K1005) | yes | yes for p90 ("Here"); see card point 2 | no |
| Band method (K1007) | no | only for p90 | no, source is silent |
| One call at a time (K1012) | yes | yes: card and board fact | no |
| Own time (K1013) | first sentence | yes: points 3 and 4 | no, source is silent |
| One-step finish after canary (K1020) | yes | yes | no |
| Removing the unused set (K1019, K1020) | K1020 yes; K1019 only for the new set | yes | ECS may keep the old set; mark it |
| Peak factor (K1028) | yes | yes: "here", board fact | no |
| New machines serve nothing (K1024) | yes | card point 5 lacks "Here" | no; source only says not counted in metrics |

## Boards

1. `rolling-batches`: no two steps can be swapped. The batch size equals the non-zero limit, so "ready before the next stop" and the extra or missing limit force every order. Undo cases too.
2. `traffic-shift`, private test fails: the card says "else go back" and "all traffic on the old set, and the new set removed", so a player may add "Send all to old". The key is start, test, remove new (K1019 says "stays with or returns"; the card drops "stays"). Fix: card point 4 above.
3. `traffic-shift`, "back" and "Remove new set": only the listing order separates them. "Then" in the same new point settles it.
4. `traffic-shift`, canary leaving "Test it privately" unused: fair and clear. The card lists every canary step, and successful blue-green releases leave tiles unused too.
5. `span-walk` and `slow-span`: no case has "stay at the start" as its answer.
6. `slow-span` ask: "Follow the calls" reads like `span-walk`, where earlier calls and replies are walked, but the key is the direct chain. Use: "Go down the chain of calls from the gateway to the service with the most time of its own."

## Items in the pools

1. `signal-pick`: "What did #5 send?" can be read as the calls it made (trace), next to "#18 called what?" (trace). Key is log. Use "Body sent in #5?" in `POOL`, the forced list in `solve.js` and `cases.json`.
2. `alert-symptom`: "Spare disk failed" is keyed "wait", but footnote 25 of the cited chapter counts zero spare capacity as imminent. Use "1 of 3 spares dead".
3. `alert-symptom`: "Pages take 12 s" collides with the bin "Page now". Use "Site takes 12 s".
4. `scale-signal`: all 14 fit one bin; the two strips decide each by numbers.
5. Every other `signal-pick` and `alert-symptom` item fits one bin.
6. An `alert-symptom` item id comes from its label, so a renamed item also changes `cases.json`, `expected.json` and any copy of the pool in the oracle.

## Answers given away

1. `load-estimate` and `capacity-fit`: the "Units" fact "byte = 8 bits" reminds of the bytes against bits trap. The card already says it.
2. `span-walk` ask "and back to the gateway" hints that replies return. Mild.
3. `alert-symptom`: "CPU 90%, all fast" and "CPU spike, all ok" settle themselves, but without the ending the item would fit no bin. No change.
4. Nothing else found in asks, labels, board facts, diagrams or card points; boundary wording on cards is a rule the player needs.

## Cases

Own answers written before opening `expected.json`, all matching: 2 or more cases in each of the 15 families. In `signal-pick` and `alert-symptom`, `cases.json` itself carries the key (`about`, `harm`), so those were not blind. No wrong key among those. Minor: `slow-span-03` picks Orders with or without subtracting, unless the player takes the gateway.

## Titles and goals (`data/curriculum.json`)

1. S05 goal "Tell an alert a user would feel from one about a cause": some causes page (disk full in 1 hour), and the alert timer is left out. Use "Decide what should page someone, and when an alert fires."
2. S07 goal covers the signal but not the machine count. Use "Pick a scaling signal and work out how many machines it asks for."

`signal-pick` `levels` says one question always "sounds like a single slow request"; the forced "Has load doubled?" does not.

## Not checked

Seeded cases were read from `solve.js`, not played. No tests or oracles were run. The boards were not viewed in a browser.
