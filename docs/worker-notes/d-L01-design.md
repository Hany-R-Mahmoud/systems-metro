# L01 Network Line: family designs

For the family writers. Read with `docs/plan-d.md` section 3 and `docs/template-views.md`. Rules: `content/knowledge/L01.json`. Stations: `content/lines/L01/`.

## Common

- One tag per family, equal to the family name. One family per station.
- Anything the view draws that needs a condition (a "not cached" text, a tile list) goes in the case's `board` object, written by `generate`. `view` binds to it. The oracle reads the inputs only, never `board`.
- `solve` returns `{answer, rule or rules, ...detail}`. `answer` has the template's shape, so `view.expect` is left out.
- In every trap below the oracle must work from the inputs, not from tile ids.

| Station | Family | Template |
|---|---|---|
| S01 | `dns-lookup` | trace |
| S02 | `wrap-layers` | order |
| S03 | `tcp-exchange` | order |
| S04 | `transport-pick` | sort |
| S05 | `http-message` | order, two parts |
| S06 | `loss-stall` | mark |
| S07 | `tls-flight` | order |
| S08 | `push-channel` | sort |
| S09 | `page-load` | trace |

`titles.json` rewrites the S06 goal: the player marks held-back files and doesn't sort version changes.

## 1. `dns-lookup` (S01, trace; K101, K102, K103)

- Diagram: `dev` client "Your device", `res` dns "Resolver", `root` dns "Root server", `tld` dns ".com server", `auth` dns "Domain server". Links `dev-res`, `res-root`, `res-tld`, `res-auth`. Start `dev`.
- Inputs: `name`; `address`, `domainNs`, `tldNs`, each `null` or `{age, ttl}` in seconds (what the resolver has cached).
- Logic: a record is usable when not null and `age < ttl`. Path starts `dev,res`. If `address` usable, then `dev`. Else start at the domain server if `domainNs` is usable, else the .com server if `tldNs` is usable, else root. From there down, each server is visited as `server,res`. End with `dev`.
- View: facts "Name", "Address record", "Domain server's NS", ".com server's NS", each "90 s old, TTL 60 s" or "not cached" (from `board`). Ask: "Trace the lookup until your device has the address."
- Example: address `{90,60}`, domainNs `{100,3600}`, tldNs `{100,86400}`. Answer `["dev","res","auth","res","dev"]`.
- Nothing cached: `["dev","res","root","res","tld","res","auth","res","dev"]`.
- Boundary: `age == ttl` is expired. Tempting mistake: going to root although a deeper server is still cached.
- Seed varies the three ages, TTLs and nulls, and the name (use `.com` names under `example.com` or ending `.test.com` style invented names; the server label stays ".com server").
- Domain NS usable with .com NS expired still goes straight to the domain server.

## 2. `wrap-layers` (S02, order; K104, K105, K106)

- Inputs: `transport` ("TCP" or "UDP"), `routers` (1 to 3), `sender` (0 = laptop, n = Router n), `data` (short name, such as "a page request").
- Path: Laptop, Router 1 … Router n, Server. Next hop = the node after `sender`.
- Tiles (7): link to the next hop, one wrong link tile, "IP: to Server", one wrong IP tile, "TCP header", "UDP header", "Data". Wrong link tile: "Link: to Server", or "Link: to Router n" when the next hop is the server. Wrong IP tile: "IP: to Router k" (the next hop, or the last router when the next hop is the server). Ids by meaning of the label: `link-r2`, `link-server`, `ip-server`, `ip-r2`, `tcp`, `udp`, `data`.
- Answer: `[link to next hop, ip-server, tcp or udp, data]`.
- View: strip "Path", one item per node, `sub` "sends" on the sender; facts "Carried by" (transport), "Data". Ask: "Build the frame the sender puts on its link: outermost part first."
- Example: routers 2, sender 1, TCP. Board: "Link: to Router 2", "Link: to Server", "IP: to Server", "IP: to Router 2", "TCP header", "UDP header", "Data". Answer `["link-r2","ip-server","tcp","data"]`.
- Boundary: the last router, where link and IP both name the server. Tempting mistake: IP header addressed to the next router.
- Seed varies transport, routers, sender, data (give at least 8 data names).

## 3. `tcp-exchange` (S03, order; K107, K108, K109, K110)

- Inputs: `phase` ("open", "data", "close"). Open and data: `clientStart`, `serverStart` (3 digits or fewer), and for data `bytes`. Close: `closer` ("client" or "server"), `closerNext`, `otherNext` (next sequence numbers), `bytes` still to send by the other side.
- Labels start "C:" or "S:" and may carry `piece` client or service.
- Open: "C: SYN seq=100", "S: SYN-ACK ack=101", "C: ACK ack=301", plus wrong "S: SYN-ACK ack=100" and "C: ACK ack=300". Answer: the three right ones.
- Data: open tiles (one wrong handshake tile only), then "C: data 50 bytes", "S: ACK ack=151", wrong "S: ACK ack=150". 7 tiles. Answer 5.
- Close (A = closer, B = other): "A: FIN seq=a", "B: ACK ack=a+1", "B: data n bytes", "A: ACK ack=b+n", "B: FIN seq=b+n", "A: ACK ack=b+n+1", "A: TIME-WAIT", wrong "B: ACK ack=a". Answer: the first seven in that order.
- Facts: the starting or next numbers, the byte count, who closes first. In close add "B sends FIN": "once its data is ACKed", which makes the order unique. Ask: "Put the messages in order. Each is sent after the one before arrives."
- Example (close): closer client, a=500, b=900, 20 bytes: FIN 500, ACK 501, data, ACK 920, FIN 920, ACK 921, TIME-WAIT.
- Boundary: the FIN uses a number, so the last ACK is b+n+1. Tempting mistake: ACK equal to the number received.
- Seed varies phase, numbers, bytes, closer.

## 4. `transport-pick` (S04, sort; K111, K112, K113)

- Inputs: `items`: 6 of `{id, name, lost, receivers}`; `lost` is "needed" or "skip"; `receivers` is 1 or a number above 1.
- Bins: `tcp` "TCP", `udp` "UDP".
- Logic: receivers above 1: UDP (generate these only with "skip"). Else "needed": TCP. Else UDP. Include both bins and at least one one-receiver "skip" item.
- View: items labelled with `name` (18 or fewer); strips "If one is lost" (`sub` "needed" or "skip") and "Receivers" (`sub` the number), labels = names. Ask: "Sort each message to the transport that gives what it needs and no more."
- Example: Invoice (needed, 1): tcp. Room sensor (skip, 1): udp. Lobby alert (skip, 40): udp. Emoji reaction (needed, 1): tcp. Fire reading (skip, 1): udp. Contract (needed, 1): tcp.
- Name pool (20 or more): names must not hint at the answer either way, so mix grave and trivial ones across both properties.
- Boundary: one receiver with "skip" (UDP although TCP would also deliver). Tempting mistake: picking TCP because the data sounds important.
- Seed varies the names drawn and each item's properties.

## 5. `http-message` (S05, order with two parts; K114, K115, K116, K117)

- Inputs: `method` (GET, HEAD, DELETE), `path`, `host`, `result` ("found", "missing", "deleted"), `body` (short ASCII text: the resource, or the server's "not found" text). "deleted" only with DELETE, "found" only with GET and HEAD.
- View: `parts` "Request" and "Reply", each with its own `tiles` from `board`; facts "Client wants", "Server has". Ask: "Build both messages. Give Content-Length wherever the resource or error has content."
- Request tiles: "GET /tea HTTP/1.1", "Host: cafe.test", "(empty line)", wrong "GET /tea", wrong "HTTP/1.1 200". Answer `[start, host, blank]`.
- Reply tiles: right status "HTTP/1.1 200", "HTTP/1.1 204" or "HTTP/1.1 404", one wrong status; "Content-Length: n" and a wrong count; "(empty line)"; "Body: text". For 204 offer no length tiles.
- Reply answer: found GET and every missing GET or DELETE: `[status, length, blank, body]`; HEAD: `[status, length, blank]`; deleted: `[status, blank]`.
- `answer`: `{"parts":[[request ids],[reply ids]]}`.
- Labels are 18 characters or fewer: path "/x" for DELETE, up to 4 characters for HEAD, 5 for GET; body up to 12 characters.
- Example: GET /tea, found, body "green": parts `[["start","host","blank"],["s200","len5","blank","body"]]`.
- Boundary: HEAD states the length and sends no body. Tempting mistake: a body after HEAD (or a 200 with a body for a delete).
- Seed varies method, result, path, body text, host.

## 6. `loss-stall` (S06, mark; K118, K119, K120)

- Inputs: `version` ("1.1", "2", "3"); `connections`: one list, or two for "1.1", of packets `{n, file}`; `lost`: list of packet numbers (one; "3" may have two). Numbers are unique and rise in sending order. On "1.1" a file's packets are next to each other on one connection.
- Logic: "1.1": on the connection with the lost packet, every file with a packet numbered `lost` or higher waits; the other connection is untouched. "2": every file with a packet numbered `lost` or higher. "3": only files owning a lost packet.
- View: items = files (3 to 6, such as "app.js"); strips "Sent, in order" or "Connection A" and "Connection B", `label` file, `sub` "p3" or "p3 lost"; facts "Version". Ask: "Mark every file that cannot finish until the lost data is sent again."
- Example: version 2, packets 1 logo, 2 app, 3 style, 4 app; lost 3. Answer `["app","style"]`. Same packets on version 3: `["style"]`.
- Boundary: a file whose last packet is just before the lost one is complete. Tempting mistake: treating HTTP/2 streams as independent.
- Seed varies version, files, packet interleaving, lost packet. Make sure at least one file is not held.

## 7. `tls-flight` (S07, order; K122, K124, K125)

- Inputs: `mode` ("full", "resume", "early"), `server` (invented name), `request` (such as "GET /menu").
- Tile ids and labels: `ch` "C: ClientHello", `early` "C: Early request", `sh` "S: ServerHello", `ee` "S: Extensions", `cert` "S: Certificate", `cv` "S: CertVerify", `sf` "S: Finished", `cf` "C: Finished", `req` "C: Request".
- Full (8 tiles, no `early`): `ch sh ee cert cv sf cf req`. Resume (8 tiles, `cert` and `cv` unused): `ch sh ee sf cf req`. Early (`cert`, `cv` unused, no `req`): `ch early sh ee sf cf`.
- View: facts "Visit" ("first", "resume, saved key", "resume, early data"), "Server", "Request"; ask: "Order the messages of this handshake. Leave out any it doesn't send."
- Boundary: early data sits right after ClientHello. Tempting mistake: sending the certificate again on resumption.
- The ruling for "early" says the request can be replayed, and that the game leaves out the end-of-early-data marker.
- Fixed set of facts (3 modes): `replay` says so; server and request names give the distinct cases.

## 8. `push-channel` (S08, sort; K126, K127, K128, K129)

- Inputs: `pages`: 6 of `{id, name, sends, proxyHolds}`, both booleans; `sends` = the client must send on the same channel. Never both true (no rule covers it).
- Bins: `ws` "WebSocket", `sse` "Server-sent events", `poll` "Long polling".
- Logic: `sends`: ws. Else `proxyHolds`: poll. Else sse. Each case uses all three bins.
- View: items labelled `name`; strips "Client" (`sub` "sends too" or "listens") and "Proxy" (`sub` "holds" or "streams"), labels = names; fact "Try first": "SSE, long poll, WS". Ask: "Give each page the first channel on the list that works for it."
- Example: Chat (sends, streams): ws. Scores (listens, streams): sse. Parcel (listens, holds): poll.
- Boundary: listens behind a holding proxy. Tempting mistake: WebSocket for everything that updates live.
- Seed varies names (pool of 20 or more) and properties.

## 9. `page-load` (S09, trace; K5, K101, K103, K130)

- Diagram: `br` client "Browser", `bc` cache "Browser cache", `dns` dns "Resolver", `cdn` cdn "CDN", `web` service "Web server". Links `br-bc`, `br-dns`, `br-cdn`, `cdn-web`. Start `br`.
- Inputs: `browserCopy`, `cdnCopy`: `null` or `{age, life}`; `address`: `null` or `{age, ttl}` (the CDN's address as the device holds it).
- Logic: path `br,bc,br`. If `browserCopy` is fresh (`age < life`, K5), stop. Else if `address` is not usable (`age >= ttl` or null), add `dns,br`. Add `cdn`. If `cdnCopy` is not fresh, add `web,cdn`. Add `br`.
- View: facts "Browser's copy", "Address record", "CDN's copy", each "30 s old, good for 60" or "none" (from `board`). Ask: "Trace the request until the browser has the page."
- Example: browser copy `{90,60}`, address `{20,300}`, CDN none: `["br","bc","br","cdn","web","cdn","br"]`.
- Boundary: age equal to lifetime is stale. Tempting mistake: asking the resolver while the record is still valid.
- Seed varies the three records; keep fresh browser copies to about one case in five.

## Evidence

| Rule | Source and section | Pointer |
|---|---|---|
| K101 | RFC 1034, 5.3.1 | stub hands the work to a recursive server |
| K102 | RFC 1034, 4.3.2 | referral at a zone cut |
| K103 | RFC 1034, 5.3.3 (TTL: 3.6) | cache first, then closest known servers |
| K104 | RFC 1122, 1.3.3 | segment, datagram, frame definitions |
| K105 | RFC 791, 2.2 | local network address is for the next gateway |
| K106 | RFC 791, 2.2 (TTL: 3.1) | gateway strips and rebuilds local header |
| K107 | RFC 9293, 3.5 | three-way handshake |
| K108 | RFC 9293, 3.4 | ACK is next expected; SYN, FIN occupy numbers |
| K109, K110 | RFC 9293, 3.6.1 | half-close; 2×MSL wait |
| K111 | RFC 9293, 2.2 | reliable in-order byte stream |
| K112 | RFC 8085, 3.3 | what UDP lacks |
| K113 | RFC 8085, 4 | multicast and broadcast usually on UDP |
| K114 | RFC 9112, 2.1 | message parts |
| K115 | RFC 9112, 3 and 3.2 | request line; Host required |
| K116 | RFC 9110, 15 | status code meanings |
| K117 | RFC 9112, 6.3 | body length precedence |
| K118 | RFC 9112, 9.3.2 | replies in request order |
| K119 | RFC 9114, 1.1 | TCP loss stalls all HTTP/2 transactions |
| K120 | RFC 9114, 2 | one stream per request on QUIC |
| K121 | RFC 9114, 1.2 | QUIC folds in TLS 1.3 |
| K122, K123 | RFC 8446, 2 | figure 1 order; key exchange; encryption |
| K124 | RFC 8446, 2.2 | PSK replaces certificate messages |
| K125 | RFC 8446, 2.3 | early data lacks replay protection |
| K126 | RFC 6455, 1.2 (handshake: 1.3) | either side sends at will |
| K127 | HTML Standard, 9.2 | server push, reconnect, last event ID |
| K128 | RFC 6202, 2.1 | hold, answer, ask again |
| K129 | RFC 6202, 3.2 | intermediaries may buffer a whole response |
| K130 | RFC 9111, 4 (4.3 validation) | fresh served without origin |
| K131 | RFC 9112, 9.3 | persistent connections |
| K132 | HTML Standard, link type stylesheet | external resource link |

K129's "a long poll gets through" and the "try first" order in `push-channel` are this game's reading, not stated by RFC 6202.

Lead: the `transport-pick` ask must not state the rule (changed above).
