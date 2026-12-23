# Facts check, line L09 (Reliability Line)

Result: 27 rules (K901 to K927). 25 OK, 2 UNSUPPORTED (K906 and K920, both in part), 0 WRONG, 0 SECTION. Every cited heading is on its page.
Also: 2 board or card gaps a player can trip on (S04 reset times, S06 step order), 1 `ask` that gives an answer away (`failover-order`), 1 station goal that is wrong (S06).

Method: two cases (boundary and tempting mistake) for each of the 12 families, worked from the rule text first; all match `expected.json`. All committed cases re-solved and their labels compared with the case data by script: no mismatch, no swapped number or name. All 14 rule sources opened today (Keenable; the two Google SRE pages with curl, to get the headings). L09-S09 skipped.

## Problems to fix, most serious first

1. **S04, `breaker-state`: the board does not say when the count resets.** The solver resets at 10, 20, 30 (counted from 0 s). The fact says only "every 10 s". In `breaker-state-boundary`, a player who counts the interval from the first failure (4 s) opens the breaker at 11 s. With that reading, 3191 of 6000 generated cases change.
   Fix in `family.json`, fact "Count resets": `every {$.window} s, from 0 s`.
2. **S06, `failover-order`: two pairs of steps can be swapped without breaking a card rule.**
   - "Writes go to X" and "Build new standby": card point 4 says "Afterwards build a new standby", right after promotion, which leads a player to put the build before the writes. Only the `ask` ("writes back as soon as possible") orders them. No rule or card point says to send writes to the new primary.
   - "Checks fail" and "Cut off": only common sense orders them. No rule says the failure is found first.
   - Fix K921 statement: `Failover starts when the failure is detected. Promote the standby, then send writes to it. A new standby is built afterwards, ready for the next failure.` Section `26.3. Failover` supports this (failover tools detect and move the address; rebuilding comes after and takes time).
   - Card point 4: `A standby database takes writes only after promotion. Then send writes to it, and after that build a new standby for the next failure.` (134)
   - Card point 5: `When checks report the old primary failed, cut it off before promoting. It may be silent but running, and two primaries can damage the data.` (140)
3. **`failover-order` `ask` gives the tempting case away.** "never two primaries" is the deciding rule and also rules out both extra tiles. After fix 2, use: `Order the steps still needed to get writes back safely and soon.` (`cases.json`, `solve.js`).
4. **K920**: the cited section says nothing about delay. A better source states it. See table.
5. **K906**: memory, threads and connections are listed under another heading of the same page. See table.
6. **S06 goal** "Follow traffic from a failed node to its standby." says one failed node sends traffic to standby. That is K919's misconception. Fix: `Follow traffic as servers fail, then bring in a standby database.`
7. **S06 card point 2** says "primary group"; the board and diagram say "Main group", and "primary" also names the database. Fix: `Requests go to the main group while the router sees at least one healthy server in it. Only with none do they go to standby.`
8. **Game rules on cards not marked "Here"** (the ruling does show "Simplified model", so this is minor):
   - S02 point 2: `The wait includes network time as well as the server's work. Here a reply arriving exactly at the limit still counts.` (117)
   - S03 point 5: `Each request gets a fixed number of tries. Never retry a malformed one. Here, also give up on one the server rejects as overloaded.` (131) "Never" for overload is too strong: the SRE chapter "Handling Overload" allows a retry when only a few servers are overloaded. In K910, start the overload part with "In the game".
   - S08 point 2: `Importance, highest first: Must, High, Low, Spare. Here, inside one level, the earlier arrival wins.` (100)
   - S08 point 5: `Work that cannot finish before its caller gives up is dropped. Here, finishing exactly at the limit still counts.` (113)

## Rules

| Id | Verdict | Evidence | Fix |
|---|---|---|---|
| K901 | OK | Section says a refused connection or unavailable network means the server cannot have received it. | none |
| K902 | OK | No reply before time-out means result unknown, done or not. | none |
| K903 | OK (simplified) | Section names three reply kinds: success, error, unreadable. That the unreadable one leaves the result unknown is the writer's inference; the page uses "unknown" only for time-out. It contradicts nothing and card point 3 words it carefully ("the server says"). RFC 9110 `9.2.2. Idempotent Methods` (opened) also treats a reply the client could not read as a communication failure. | none |
| K904 | OK (simplified) | Longest wait for a request; network delay is factored in. The exact-limit case is marked as game rule. | card only, problem 8 |
| K905 | OK | Pick an acceptable false time-out rate, then take that latency percentile of the called service. | none |
| K906 | UNSUPPORTED (in part) | `Timeouts` says resources stay used while waiting. The list memory, threads, connections is under `Failures Happen`, which also defines the time-out. | `section`: `Failures Happen` |
| K907 | OK (simplified) | Formula is base times 2 to the retry number, capped, first retry is number 0. The instant failure is marked on card and board. | none |
| K908 | OK | Random factor from 0 to 1 times the capped value. | none |
| K909 | OK | PUT, DELETE and safe methods may be repeated automatically; others not unless known safe. The page also allows it when the client can tell the request was never applied; no board needs that. | none |
| K910 | OK (simplified) | Limit tries; do not retry malformed or permanent errors; overload gets a status that tells clients not to retry. Not marked on the card. | problem 8 |
| K911 | OK (simplified) | Closed-state counter resets at intervals. | board fact, problem 1 |
| K912 | OK (simplified) | The bullet says "exceeds" the threshold, a later paragraph in the same section says it opens when the specified number occurs. The rule follows the paragraph; it is not stricter than the section. | none |
| K913 | OK | Open fails at once; timer expiry gives half-open. "From that very second" is a fair boundary on the card. | none |
| K914 | OK | Consecutive successes close and reset; any failure reopens and restarts the timer. | none |
| K915 | OK (simplified) | Formula is peak rate times 99th percentile latency plus spare. With equal call times the percentile is the call time; rule and card both state steady rate and equal times. | none |
| K916 | OK (simplified) | Full pool and queue: the call is not run. No waiting line is marked on the card. | none |
| K917 | OK | A pool per dependency; a failing one affects only its pool. | none |
| K918 | OK | Less efficient resource use is listed as the cost. | none |
| K919 | OK | Only healthy primaries are returned; secondaries only when all primaries are unhealthy. | none |
| K920 | UNSUPPORTED (in part) | Section says answers depend on health, nothing about the time before a failure is seen. The writer's reading is right: a status turns unhealthy only after a set number of failed checks, and DNS is updated then (page opened). | New source `https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html`; K920 `section`: `How Route 53 determines the status of a private endpoint health check` |
| K921 | OK (simplified) | Standby is promoted; one server remains until a new standby is built. | add order, problem 2 |
| K922 | OK | Silent nodes may still run; starting elsewhere risks data divergence or corruption; fencing first makes it safe. | none |
| K923 | OK (simplified) | The hard-dependency paragraph multiplies for "independent" systems. "Only when" is the definition of independence. S07 card point 4 states it. | none |
| K924 | OK | Drop part of the traffic near overload and keep doing useful work. | none |
| K925 | OK (simplified) | A level is refused only while all lower levels are being refused; lower levels go first. The names and the tie-break are the game's, marked "Game order" in the rule, not on the card. | card only, problem 8 |
| K926 | OK | Degradation does less work, for example a subset from memory. | none |
| K927 | OK (simplified) | `Missing deadlines`, inside the cited section: do not work on what cannot make the deadline. Exact-limit rule is marked in the rule. | card only, problem 8 |

## Cards

- Every other card point is backed by a rule in `card.rules`. First points are purpose statements. All points are within 160 characters.
- S07: point 4 does say the sums hold only when parts fail independently. Point 5 (cost, K12) is not used by the `availability` board; it fits the planned `availability-cause`. No edit suggested.
- S02: points 3 and 4 (K905, K906) are not used by `timeout-cut`; they fit the planned `timeout-cut-cause`.
- S06 diagram (minor): the Standby group has no link to any database.

## Game facts only the board states

- "Takes over: B", "Standby: healthy", "Each call ends at once", "Full answer: 2 units", "Cheap answers", "Calls ending: none": all clear, none contradicts a source.
- `failover-path`: no case where staying at the client is right; every request reaches the router first.
- Other than problem 3, no `ask`, label, board fact, diagram or card point gives a tempting case away. "+key: safe to repeat" is needed to solve `retry-call`.
- Other than problems 1 and 2, no player lacks a rule.

## Station titles and goals

- S06: wrong, problem 6.
- S02 goal "Set a timeout..." : today the only board has a given timeout and asks which calls are cut. True once `timeout-cut-cause` is added.
- S03: `titles.json` already replaces the curriculum goal with an accurate one.
- All others (S01 to S08) are accurate.

## Cases worked by hand

| Family | Boundary | Tempting mistake |
|---|---|---|
| fail-sight | never, unknown, done, failed, unknown, unknown (9 > 5), unknown | unknown, unknown, never, failed, unknown, done |
| timeout-cut | c4, c5, c6 (500 = 500 kept) | c1, c4, c6, c7 |
| backoff-times | 2, 6, 14, 24 | 3, 9, 21, 33, 45 |
| retry-call | again: c2, c4, c6 | again: c3, c4, c5, c6 |
| breaker-state | closed, closed, open, open, half, closed | closed, open, half, half, open, open |
| pool-admit | refused c2, c7 | refused c1, c3 |
| pool-size | mail 4, maps 5 | pay 9, search 3, photos 2 |
| failover-path | main, standby, main | main, ends at dead server, standby, main |
| failover-order | fence, promote, send, rebuild | detect, fence, promote, send, rebuild |
| availability | exact target: 0.9900, meets | weak link: 0.9500, does not meet |
| shed-reject | nothing refused | r1, r3, r5 |
| still-worth | work r1, r3, r5 | work r3, r4, r6 |
