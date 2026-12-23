# Fact review: line L03 (2026-12-23)

Scope: stations S01 to S08, rules K301 to K323, the 12 families. L03-S09 skipped (lead C).

## Rules (22 OK, 1 UNSUPPORTED, 0 WRONG, 0 SECTION)

| Id | Verdict | Evidence | Fix |
|---|---|---|---|
| K301 | OK | "Queue Management": a queue forms only when arrivals stay above the processing rate. The per-second growth is plain arithmetic on that. | none |
| K302 | OK | Same section: with a full queue ten times the thread count, most of a request's time is waiting. | none |
| K303 | OK | "Server Overload": one cluster fails, the other gets more than it can take and crashes. The snowball is also in "Service Unavailability". | none |
| K304 | OK | 4.2, roundrobin: servers are used in turns. | none |
| K305 | OK | 5.2 weight: load is in proportion to weight over the total; 0 takes no part in balancing. Text read from the same manual's other versions (see Limits). | none |
| K306 | OK | 4.2, leastconn: lowest connection count wins, level servers take turns. 3.0 also counts queued connections, which the game has none of. | none |
| K307 | OK | 4.2: turns are fairest when processing time is even; fewest connections is advised for long sessions. | none |
| K308 | OK | 4.2, source and map-based: the hash is divided by the running servers' total weight and picks a position in the list of live servers. | none |
| K309 | OK | 4.2, map-based: most mappings change when the server count changes. | none |
| K310 | OK | "Sticky sessions": the cookie names the target and later requests follow it. | none |
| K311 | OK | Same section: unreadable, deregistered or unhealthy target gives a new pick and an updated cookie; an expired cookie is no longer sticky. | none |
| K312 | OK | NLB intro: flow hash on protocol, addresses and ports (also TCP sequence number, which the game omits). | none |
| K313 | OK | Condition types: host, header, method, path, query, source IP. Cookies are not their own type; they are reached through the header condition. | none |
| K314 | OK | The HTTPS listener ends the connection and decrypts; the page points to a TCP listener for pass-through without decrypting. | none |
| K315 | OK | "Health check settings": consecutive failures take a target out. | none |
| K316 | OK | Same: consecutive successes put it back. | none |
| K317 | OK | Page intro: only healthy targets get requests; if all are unhealthy it fails open. | none |
| K318 | UNSUPPORTED | "Solution" supports one endpoint, routing and moving or splitting services. It never calls the gateway a reverse proxy, and the page does not use that term. | Keep the statement and cite `https://learn.microsoft.com/en-us/azure/architecture/microservices/design/gateway`, section "What is an API gateway?", which says so (add it to `ruleSources`). Or delete ", a kind of reverse proxy," here and in S07 point 1. |
| K319 | OK | Offloading "Solution": TLS, authentication, throttling, monitoring and logging move to the gateway. | none |
| K320 | OK | "Problems and considerations": business logic is never offloaded. | none |
| K321 | OK | The request goes to the edge that serves it best, typically lowest latency. | none |
| K322 | OK | Same section: hit answers from the edge; miss goes to the origin and the edge keeps a copy. | none |
| K323 | OK | RFC 9111 5.2.2.7: a shared cache must not store an unqualified private response. | none |

## Card points with a problem

| Card | Problem | Fix |
|---|---|---|
| S01 point 2 | "load divided by that number of servers" reads as dividing by the number of servers. The quantity meant is requests per server. | "Each server takes a set number of requests a second. Divide the load by that number and round up to get the servers you need." |
| S06 point 5 | "A server that is out gets nothing" is false when every server is out (point 4, K317, case health-route-03). | "While any server is in, one that is out gets nothing, however idle it looks. One good check does not bring it back." |
| S04 point 4 (minor) | The remainder rule omits "place in the list of working servers, counting from 0"; only the diagram's slot labels show it. | "Hashing needs no cookie: divide the key's number by the count of working servers. The remainder is the place in their list, from 0." |

All other points are backed by a rule on their card. K10 and K5 belong to other files and were not re-checked against their sources.

## Cases

All hand answers (every case in the 12 families) match `expected.json`. All 18 `lb-layer` pool items and 16 `edge-jobs` pool items sit in the right bin.

| Case | Problem | Fix |
|---|---|---|
| health-route-01 to 09 and seeds | The board never says servers start in rotation, so checks cannot be replayed with certainty. `health-state` does show it. | Add `{ "label": "All at start", "value": "In" }` to the view facts in `health-route/family.json`. |
| load-cascade-02, -04 (and empty seeds) | The ask implies at least one server goes down; the answer is none. An empty answer is allowed by `docs/template-views.md`. | Ask: "One server stops. Tap every other server that goes down because of it, if any." |

## Station titles and goals

| Station | Problem | Fix |
|---|---|---|
| S02 goal | "Assign each request ... with and without weights": the weighted board sets a count per server, not each request. | "Hand out requests by turn, then share them by weight." |
| S07 goal | "Place the jobs done at the edge" suggests every job goes there; half the family stays in services. "Edge" also means the CDN edge in S08. | "Sort jobs between the gateway and the services behind it." |

## Question 1: queue-backlog level 1

Supported. The calm period always comes first with arrivals below capacity, so K301 and its source ("Queue Management": queuing only above the processing rate) give an empty line at its end. The busy period then starts from an empty line, which is exactly K301's assumption. "Spare capacity is not saved up" follows from this; the source does not say it in words. The solver's general `max(0, ...)` carry-over would also drain a non-empty line, which K301 does not state, but no case or seed reaches that.

## Question 2: giveaways

No `ask` or board label gives an answer away. Player code never reads a case `note` (searched `systems-metro/game/src`; template views other than `build` are not merged yet, so recheck then). Read as player text, these notes would give away answers or the deciding step:

| Note | What it gives |
|---|---|
| queue-backlog-02, -03 | the line is empty |
| load-cascade-02, -03 | equal share survives; more than one server fails |
| rr-turns-01, -04 | R4 goes to A; the wrap |
| weight-share-02 | the weight 0 server gets 0 |
| least-conn-02 | R4 goes to C |
| sticky-cookie-02, -03 | B's cookie and expired cookies need a new pick |
| hash-route-02, -03 | divide by 3; remainder 0 is the first server |
| lb-layer-03 | HTTPS by client address is layer 4 |
| health-state-03 | which failure removes the server |
| health-route-02, -03 | A is out; all out means all are used |
| edge-jobs-02, -03 | where the order check and path routing go |
| cdn-path-02, -03, -05 | lowest delay, stale at equal age, not stored |

The plan asks for boundary and mistake to be named in the id or note, so keep them as author text and never render `note` or the descriptive case ids.

## Limits

- HAProxy 3.0 manual: the page is larger than the reader's limit. The 3.0 balance and map-based text was read directly; the 5.2 weight text was read from other versions of the same manual.
- No board was run in a browser.
