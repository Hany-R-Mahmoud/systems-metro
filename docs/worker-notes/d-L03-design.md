# Line 3, Balancer Line: family designs

Rules are in `content/knowledge/L03.json` (K301 to K323, plus gold K5 and K10). L03-S09 belongs to lead C (amendment 2).

| Station | Families (step order) | Template |
|---|---|---|
| S01 | `queue-backlog`, `load-cascade` | dial, mark |
| S02 | `rr-turns`, `weight-share` | sort, dial |
| S03 | `least-conn` | mark |
| S04 | `sticky-cookie`, `hash-route` | sort, connect |
| S05 | `lb-layer` | sort |
| S06 | `health-state`, `health-route` | order, trace |
| S07 | `edge-jobs` | sort |
| S08 | `cdn-path` | trace |

Suggested split: writer 1 takes S01 to S03 and `sticky-cookie` (6 families), writer 2 takes `hash-route` and S05 to S08 (6 families).

Common points:
- An `ask` says what to do on the board and never states the rule that decides the answer. Use the ask given per family. The policy name may be a fact ("Policy: Round robin").
- Values that only the drawing needs go in `board`. Dial `start` comes from `board` and never equals the answer.
- Node and tile ids are letters, digits and hyphens.
- A case never has two right answers. No family needs `accepts`.

## Where each rule comes from

| Rule | Source, section | Pointer |
|---|---|---|
| K301 | sre-cascading-failures, Queue Management | too little capacity fills the queue and latency grows |
| K302 | same | full queue of 10 per thread adds ten service times |
| K303 | sre-cascading-failures, Server Overload | one replica's failure raises load on the rest, domino |
| K304 | haproxy-config-3-0, 4.2 (`balance`) | roundrobin: each server in turn |
| K305 | same, 5.2 (`weight`) | load proportional to weight over sum; 0 takes no part |
| K306 | same, 4.2 (`balance`) | leastconn: lowest count; level servers take turns |
| K307 | same | roundrobin fair when processing times are even; leastconn for long sessions |
| K308 | same, 4.2 (`balance source`, `hash-type`) | hash against a static array of live servers |
| K309 | same, `hash-type map-based` | count change remaps most |
| K310 | aws-alb-sticky, Sticky sessions | cookie routes to same target |
| K311 | same | expired, unhealthy or removed: new target, cookie updated |
| K312 | aws-nlb-intro, page title heading | layer 4; hash of protocol, addresses, ports |
| K313 | aws-alb-conditions, page title heading | host, header, method, path, query conditions |
| K314 | aws-alb-https-listener, page title heading | ends the connection and decrypts; TCP listener passes through |
| K315, K316 | aws-alb-health-checks, Health check settings | consecutive failures out, consecutive successes back |
| K317 | same page, page title heading | only healthy targets; all unhealthy means fail open |
| K318 | azure-gateway-routing, Solution | one endpoint, routes on the request |
| K319 | azure-gateway-offloading, Solution | cross-cutting jobs handled for the services |
| K320 | same, Problems and considerations | business logic separation |
| K321, K322 | aws-cloudfront-delivery, How CloudFront delivers content to your users | lowest latency edge; hit, or origin then cached |
| K323 | rfc9111-response-directives, 5.2.2.7 private | shared cache must not store |

## S01

### `queue-backlog` (dial; K301, K302)
- Decide: how long the line is after `t` seconds, and how long a newcomer then waits.
- Ask: "Set how long the line is at the end, and how long a new request then waits."
- Case: `capacity`, `arrivals` (per second), `seconds`; `board.start` for the two dials.
- View: facts "Server finishes", "Requests arriving", "For". Dials `backlog` (0 to 5000, step 10) and `waitSeconds` (0 to 60, step 1).
- Answer: `backlog = max(0, arrivals - capacity) * seconds`, `waitSeconds = backlog / capacity`. Only generate whole waits and backlogs that are multiples of 10.
- Example: capacity 100, arrivals 130, 20 s → backlog 600, wait 6.
- Seed varies: capacity, arrivals, seconds.
- Boundary: arrivals equal capacity → 0 and 0. Also include arrivals below capacity (0, never negative).
- Tempting mistake: backlog = arrivals × seconds (2600), forgetting what the server finished.

### `load-cascade` (mark on diagram; K303)
- Decide: after one server stops, which others stop too.
- Ask: "One server stops. Tap every other server that goes down because of it."
- Case: `total` load per second, `servers` `[{id, capacity}]` (3 to 6), `stopped` (an id). Before the stop the even share fits every server (`total <= capacity * count` for each).
- Method: alive = all but `stopped`. Every alive server with `capacity * aliveCount < total` stops, all at once. Repeat until none stops or none is alive.
- View: diagram of a balancer linked to each server, tag `cap 400`, the stopped one `stopped`; `pickable` excludes balancer and stopped; facts "Total load", "Split" "Evenly".
- Answer: ids of the other servers that stop, as a set; may be empty.
- Example: total 900; A 400 (stops), B 250, C 350, D 500. Share 300: B stops. Share 450: C stops. Share 900: D stops. Answer B, C, D.
- Seed varies: server count, capacities, total, which stops. Include chains of 0, 1 and 2+ rounds.
- Boundary: share equal to capacity survives (total 750, same servers → share 250, nobody else).
- Tempting mistake: marking only the first round (B).

## S02

### `rr-turns` (sort; K304, K307)
- Decide: which server gets each request.
- Ask: "Put each request on the server that gets it."
- Case: `servers` (2 to 4 names), `next` (whose turn it is), `requests` `[{id, seconds}]` (5 to 8).
- Method: request `i` (from 0) goes to `servers[(indexOf(next) + i) mod n]`. `seconds` changes nothing.
- View: items `R1 · 9 s`, bins = servers labelled in list order; facts "Policy" "Round robin", "Weights" "All equal", "Next turn".
- Example: A, B, C; next B; R1 9 s, R2 1 s, R3 1 s, R4 1 s, R5 2 s → R1 B, R2 C, R3 A, R4 B, R5 C.
- Seed varies: server count, next, request count and durations.
- Boundary: the turn after the last server is the first (R3 → A).
- Tempting mistake: R4 skips B because B still works on R1. Keep a long request first in most cases.

### `weight-share` (dial; K305)
- Decide: how many of `N` requests each server gets.
- Ask: "Set how many of these requests each server gets."
- Case: `servers` `[{id, weight}]` (2 to 4, weights 0 to 5, at least two above 0), `requests` = a multiple of the weight sum; `board.start`.
- Method: `requests * weight / sum`.
- View: facts for policy, weights and total; one dial per server, 0 to `requests`.
- Example: A 5, B 1, C 1; 14 requests → 10, 2, 2.
- Seed varies: server count, weights, multiple.
- Boundary: A 3, B 2, C 0; 25 requests → 15, 10, 0.
- Tempting mistake: equal split, or reading the weight as the number of requests.

## S03

### `least-conn` (mark with parts; K306, K307)
- Decide: which server each new request goes to.
- Ask: "Tap the server that gets each new request."
- Case: `servers` `[{id, open}]` (3), `events` in order: `{"arrive": "R1"}` or `{"close": "a", "count": 2}`; 3 to 6 arrivals. `board.arrivals` = the arrival ids.
- Method: an arrival goes to the single server with the smallest count, then adds 1 there. A close subtracts `count`. Never generate a tie for the minimum at an arrival, nor a count below 0.
- View: facts "Policy" "Least connections", "Open now"; strip of events (at most 12); items = servers, one part per arrival with `max: 1`. Answer `{"parts": [["b"], ["a"], ...]}`.
- Example: A 4, B 2, C 5. R1; A closes 2; R2; C closes 4; R3; R4 → R1 B, R2 A, R3 C, R4 C.
- Seed varies: starting counts, order of arrivals and closes.
- Boundary: a close that makes the busiest server the least loaded (C at R3).
- Tempting mistake: taking turns (the server handled least often) instead of current counts, so R4 avoids C.

## S04

### `sticky-cookie` (sort; K310, K311)
- Decide: does the cookie decide the server, and which one, or must the balancer pick afresh.
- Ask: "Put each request on the server it goes to, or on New pick."
- Case: `healthy` (names among A, B, C; at least one of the three is not healthy in most cases), `requests` `[{id, cookie, expired}]` (5 to 8, `cookie` may be null).
- Method: the cookie's server if `cookie` is set, not expired and healthy; else `new`.
- View: fact "Healthy"; items `R3 · cookie B`, `R4 · C, expired`, `R2 · no cookie` (18 characters at most); bins `a`, `b`, `c`, `new` labelled "Server A", "Server B", "Server C", "New pick".
- Example: healthy A, C. R1 cookie A → a; R2 none → new; R3 cookie B → new; R4 cookie C expired → new; R5 cookie C → c.
- Seed varies: which servers are healthy, cookies, expiry.
- Boundary: expired cookie whose server is healthy → new.
- Tempting mistake: cookie B → b although B is unhealthy.

### `hash-route` (connect; K308, K309)
- Decide: which server each client's key lands on.
- Ask: "Connect each client to the server its key lands on."
- Case: `servers` (names, list order, 2 to 4), `down` (one name or null), `clients` `[{id, hash}]` (3 to 5).
- Method: working = servers without `down`; server = `working[hash mod working.length]`.
- View: client nodes tagged `hash 17`, server nodes; `directed: false`; facts "Policy" "Key hash", "Server list", "Down".
- Answer: list of `[client, server]`.
- Example: A, B, C, D with C down → working A, B, D. Hashes 17, 9, 22, 8 → D, A, B, D.
- Seed varies: server count, which is down, hashes.
- Boundary: a hash that divides exactly (9) goes to position 0.
- Tempting mistake: keeping the old divisor of 4 and moving only C's clients. Generate at least one case with `down` where a client on a healthy server moves.

## S05

### `lb-layer` (sort; K312, K313, K314)
- Decide: the least a balancer must do to apply a routing rule: `l4`, `l7`, or `tls` (layer 7 after ending TLS).
- Ask: "Sort each routing rule by the least the balancer must do to apply it."
- Case: `items` `[{id, label, scheme, needs}]` (6 to 8), `scheme` one of `tcp`, `udp`, `http`, `https`; `needs` `address` or `request`.
- Method: `needs: address` → `l4` (also for HTTPS); `request` with `http` → `l7`; `request` with `https` → `tls`.
- Pool (label: scheme, needs): "TCP port 5432", "TCP port 25": tcp, address. "UDP port 53", "UDP source IP": udp, address. "HTTP client IP", "HTTP port 8080": http, address. "HTTPS client IP", "HTTPS to port 443": https, address. "HTTP path /images", "HTTP host api", "HTTP method POST", "HTTP header beta", "HTTP query v=2": http, request. "HTTPS path /cart", "HTTPS cookie beta", "HTTPS method POST", "HTTPS query v=2", "HTTPS header beta": https, request.
- Do not add an HTTPS host-name item: the host name can show in the TLS handshake, which K314 leaves out.
- View: bins "Layer 4 is enough", "Layer 7", "Layer 7, ends TLS"; fact "Each rule" "Routes by it".
- Example: TCP port 5432 → l4; HTTPS client IP → l4; HTTP path /images → l7; HTTP header beta → l7; HTTPS path /cart → tls; HTTPS cookie beta → tls.
- Seed varies: which items; every bin gets at least one. `replay` states the fixed pool.
- Boundary: HTTPS routed by client IP → l4.
- Tempting mistake: putting it in `tls` because the traffic is encrypted.

## S06

### `health-state` (order with `repeat`; K315, K316)
- Decide: what happens to the server at each check.
- Ask: "For each check, say what happens to the server."
- Case: `fall` (2 to 4), `rise` (2 to 3), `checks` list of `pass` / `fail` (6 to 10), server starts in rotation.
- Tiles: `stays-in` "Stays in", `goes-out` "Taken out", `stays-out` "Stays out", `comes-back` "Put back". `repeat: true`. One tile per check.
- Method: in: a fail adds to the run, a pass resets it; run = `fall` → `goes-out`. Out: a pass adds, a fail resets; run = `rise` → `comes-back`. Runs restart at each change.
- View: facts "Out after" "3 fails", "Back after" "2 passes", "At start" "In"; strip of checks.
- Example: fall 3, rise 2, P F F P F F F P P → stays-in ×6, goes-out, stays-out, comes-back.
- Seed varies: thresholds, check string. Every case takes the server out; most bring it back.
- Boundary: the `fall`-th failure in a row is the one that takes it out.
- Tempting mistake: adding up failures across a pass (out at the 5th check above).

### `health-route` (trace; K306, K315, K316, K317)
- Decide: which server gets the request now.
- Ask: "Move the request to the server that gets it now."
- Case: `fall`, `rise`, `servers` `[{id, open, checks}]` (3, all start in rotation, 4 to 6 checks each).
- Method: run each server's checks as in `health-state`. Candidates = servers in rotation, or all if none. Pick the smallest `open` (no ties).
- View: diagram client, balancer `lb`, servers tagged `open 4`; facts "Policy" "Fewest open", "Out after", "Back after", "A checks" "P F F F P" and so on. Answer `["client", "lb", "c"]`.
- Example: fall 3, rise 2. A open 1, P F F F P → out. B open 5, P P P P P → in. C open 3, F F P F F → in. Answer C.
- Seed varies: thresholds, checks, counts.
- Boundary: all three out → fewest open among all (K317).
- Tempting mistake: sending to A, which looks idle but is out. Also putting A back after one pass.

## S07

### `edge-jobs` (sort; K318, K319, K320)
- Decide: does a job go to the gateway or stay in the service that owns it.
- Ask: "Put each job at the gateway or in a service."
- Case: `items` `[{id, label, needs}]` (6 to 8), `needs` `every-service` or `own-data`.
- Method: `every-service` → `gateway`; `own-data` → `service`.
- Pool, gateway: "End TLS", "Check login token", "Limit request rate", "Log every request", "Route by path", "Add request ID", "Reject bad API key", "Count all requests". Pool, service: "Price the cart", "Check stock level", "Apply a discount", "Can Sam see #7?", "Charge the order", "Reserve a seat", "Work out order tax", "Approve a refund".
- View: bins "At the gateway", "In the service".
- Example: Check login token, End TLS, Log every request → gateway; Price the cart, Can Sam see #7?, Reserve a seat → service.
- Seed varies: which jobs; at least 2 per bin. `replay` states the fixed pool.
- Boundary: "Route by path" is the gateway's own job (K318).
- Tempting mistake: "Can Sam see #7?" at the gateway because it sounds like a login check; it needs order data.

## S08

### `cdn-path` (trace with parts; K5, K321, K322, K323)
- Decide: the whole path of each request, there and back.
- Ask: "Move each request to where it is answered, and back to the user."
- Case: `lifetime` (s), `private` (bool), `edges` `[{id, latencyMs, age}]` (3; `age` null = no copy), `after` (2 or 3 numbers: seconds since the previous request, first 0). If `private`, every `age` is null.
- Method: edge = lowest `latencyMs` (no ties). Before each request add `after` to every copy's age. Fresh copy (`age < lifetime`) → `["user", e, "user"]`. Otherwise `["user", e, "origin", e, "user"]`, and unless private the edge's age becomes 0.
- View: diagram user, edges tagged `20 ms`, origin; facts "Fresh for", "Private", "Copy at A" (value "age 10 s" or "none") and so on; one part per request, "First request", "30 s later", start `user`.
- Example: lifetime 60, not private; A 80 ms age 10, B 20 ms none, C 45 ms age 5; after 0, 30, 30. First: user, b, origin, b, user. Second (age 30): user, b, user. Third (age 60, stale): user, b, origin, b, user.
- Seed varies: latencies, ages, lifetime, gaps, private.
- Boundary: age equal to lifetime is stale.
- Tempting mistake: going to an edge that has a copy instead of the lowest-delay edge. Also a private response treated as cached.
