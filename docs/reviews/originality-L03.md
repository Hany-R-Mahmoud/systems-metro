# Originality review: line L03 (S01 to S08; S09 skipped)

Result: **0 strong, 10 mild.** No copied sentence and no run of seven or more shared words found (terms of art and formulas excepted). The mild flags follow a source's sentence frame.

## Checked

- 165 prose sentences: 43 rule statements and 23 misconceptions in `content/knowledge/L03.json`, 6 from gold rules K5 and K10, 50 card points, 13 asks, 28 case notes, 2 station goals.
- Also read, not counted: diagram, item and fact labels in the eight stations and their twelve families.
- Sources: all 11 in the knowledge file, plus RFC 9111 section 4.2 for K5.
- Diagrams: compared with SRE Figure 22-2, the Azure multiple-services and TLS offloading figures and the CloudFront delivery figure. No station diagram mirrors them.
- Names, logos, courses, publishers, real transit systems: none found in player text.

## Flags

Files: `K...` rows are in `content/knowledge/L03.json`; `S0n` rows are `card.points` in `content/lines/L03/L03-S0n.json` (points counted from 1).

| # | Mark | Where | Our text | Too close to | Replacement |
|---|---|---|---|---|---|
| 1 | mild | K321 statement, sentence 1 | A CDN sends a user to the edge location that can serve them best, normally the one with the lowest network delay. | CloudFront "How CloudFront delivers content to your users", step 2: "that can best serve the request, typically the nearest". The closest match on the line. | A CDN points each user at whichever edge location suits them best. Usually that is simply the one the network reaches with the least delay. |
| 2 | mild | K311 statement | With no cookie, an expired cookie, or a cookie naming a server that is unhealthy or removed, the balancer picks a server afresh and the cookie then names the new one. | ALB "Duration-based stickiness", third paragraph, last sentence: same order (bad cookie or gone/unhealthy target, new target chosen, cookie rewritten). | A cookie steers nothing if it is missing, has expired, or names a server that is unhealthy or removed. The request then gets a fresh pick, and the client leaves with a cookie for the server picked. |
| 3 | mild | S04 point 3 | Without a usable cookie, the balancer chooses a server afresh and the cookie is updated to name it. | Same sentence as row 2: its closing frame (choose a new one, then update the cookie). | If no cookie can be used, the request is balanced from scratch, and the client leaves with a cookie for that server. |
| 4 | mild | K317 statement, sentence 2 | If every server is out, the game's balancer sends requests to all of them instead of none; not every balancer does this. | ALB "Health checks for Application Load Balancer target groups", third paragraph, first sentence: same frame (if all are unhealthy, the balancer routes to all). | With nothing left in rotation, the game's balancer tries every server again rather than turn requests away; not every balancer does this. |
| 5 | mild | S06 point 4 | If every server is out, some balancers send requests to all of them rather than to none. | Same sentence as row 4. | With nothing left in rotation, some balancers try every server anyway instead of turning requests away. |
| 6 | mild | K318 statement, sentence 2 | It reads each request and forwards it to the right service, so services can be moved or split without changing clients. | Azure Gateway Routing, "Multiple disparate services", last sentence: same ending (rearrange services behind the gateway, clients unchanged). | It reads each request and passes it to the right service. You can relocate or divide the services and leave every client as it is. |
| 7 | mild | S07 point 2 | Because clients talk only to the gateway, services behind it can move or split without the clients changing. | Same sentence as row 6. | Clients only ever see the gateway, so you can relocate or divide the services without touching a single client. |
| 8 | mild | K320 statement | Business logic, meaning decisions that depend on one service's own rules and data, stays in that service and is never moved into the gateway. | Azure Gateway Offloading, "Problems and considerations", bullet "Business logic separation": its one-line ban turned into passive voice. | Business logic, meaning decisions that depend on one service's own rules and data, belongs to that service alone; the gateway takes none of it on. |
| 9 | mild | K323 statement | A shared cache such as a CDN edge must not store a response marked private, so every request for it reaches the origin. | RFC 9111 section 5.2.2.7, second paragraph, first sentence: same core clause (shared cache, a ban on storing, the response). | Marking a response private bars shared caches, a CDN edge among them, from keeping it, so every request for it reaches the origin. |
| 10 | mild | S02 point 4 | A weight of 0 means that server gets no share at all. | HAProxy server `weight` parameter, the sentence about value 0: same opening (a setting of 0 means the server does something). | Set a server's weight to 0 and it is never given a turn. |

## Limits

- The HAProxy 3.0 manual is too long for the page reader. The algorithm text was read from 3.0. The `weight` text was read only as older HAProxy documentation wording quoted in search results, so row 10 and K305 are not verified against 3.0.
- The SRE chapter was read up to Load Shedding, which covers both cited sections. SRE Figures 22-1 and 22-3 were not viewed.
- The comparison was by reading, not by an automated n-gram match.
