# Facts review, line L01

Sources read 2026-12-23 through Keenable page fetch (prompted extracts for long pages, so quotes are as the tool returned them). "OK" means the named heading exists and supports the rule.

Counts: OK 29, WRONG 0, UNSUPPORTED 3, SECTION 0.

## Rules

| id | verdict | evidence | fix |
|---|---|---|---|
| K101 | OK | 5.3.1: a stub hands the work to a recursive server. Answer or name error is listed in 4.3.1. | none |
| K102 | OK | 4.3.2 step 3b describes a referral. It is the name server's algorithm and does not name root or top-level servers. | optional: section "5.3.3. Algorithm" (resolver side of a delegation) |
| K103 | OK | 5.3.3 step 2 starts at the closest known name server and works toward the root; answers are cached when TTL > 0. Discarding expired records is stated in 5.3.2. Expiry at age = TTL is flagged as the game's choice. | optional: "5.3.2. Resources; 5.3.3. Algorithm" |
| K104 | OK | 1.3.3 Terminology defines segment, datagram, packet, frame, with the same nesting. | none |
| K105 | OK | 2.2: IP keeps the destination; the local network address is the gateway's. | none |
| K106 | UNSUPPORTED | 2.2 covers stripping and adding the local header. It does not mention time to live. "Decrease by at least one" is in 1.4, 3.1 and 3.2. | section: "2.2. Model of Operation; 3.2. Discussion" |
| K107 | OK | 3.5: three-way handshake. | none |
| K108 | OK | 3.4: ACK is the next number expected; SYN and FIN use numbers; each side picks its ISN (3.4.1). | none |
| K109 | OK | 3.6.1: directions close independently; data may still flow the other way. | none |
| K110 | OK | The TIME-WAIT 2xMSL sentence (MUST-13) does sit under 3.6.1. | none |
| K111 | OK | 2.2: reliable in-order byte stream, losses retransmitted. | none |
| K112 | OK | 3.3: no retransmit, ordering or duplicate protection; congestion control via 3.1. | none |
| K113 | OK | 4: multicast and broadcast usually use UDP. "Never over TCP" is flagged as the game's. | none |
| K114 | OK | 2.1 matches. | none |
| K115 | OK | 3.2 holds the Host requirement. Method, target, version are in 3 (Request Line). | none |
| K116 | OK | 15.3.1, 15.3.2, 15.3.5, 15.5.5 match all four codes. | none |
| K117 | OK | 6.3 for 204, 304, HEAD; length counted in octets. | none |
| K118 | OK | 9.3.2: responses in request order. | none |
| K119 | OK | 1.1: a lost packet stalls all active transactions on HTTP/2. | none |
| K120 | OK | 2: one stream per request; loss on one does not block others. | none |
| K121 | UNSUPPORTED | 1.2 supports TLS 1.3 inside QUIC and faster setup. It never says QUIC runs over UDP, and no other sentence in RFC 9114 does. RFC 9000 section 1 does. | add ruleSource rfc9000 (https://www.rfc-editor.org/rfc/rfc9000.html) and cite "1. Overview" for K121, or drop "runs over UDP and" here and "over UDP" in S06 point 4 |
| K122 | OK | Figure 1 in 2 gives the same order; no data before the client's Finished. | none |
| K123 | OK | 2: key shares in the hellos, encrypted after ServerHello. | none |
| K124 | OK | 2.2: PSK-authenticated server sends neither message. | none |
| K125 | OK | 2.3: no guarantee against replay between connections. "No protection" is a bit stronger than the text. | optional: "TLS does not guarantee it cannot be replayed." |
| K126 | OK | 1.2 and 1.3 match. | none |
| K127 | OK | 9.2 Server-sent events: text/event-stream, reconnect, Last-Event-ID. | none |
| K128 | OK | 2.1 life cycle matches, including timeout. | none |
| K129 | OK | 3.2: an intermediary may buffer a whole response, so streaming fails. Not contradicted for long polling: 3.2 says the re-chunking issue does not affect it, 5.6 says intermediaries treat it as a normal request. Caveats: 5.5 (a proxy may time out a long held request) and 5.6 (caching can interfere). | none |
| K130 | OK | 4 and 4.3: fresh copies reused, others validated or replaced. | none |
| K131 | UNSUPPORTED | 9.3 Persistence says nothing about TLS or HTTPS setup. 9.7 TLS Connection Initiation does. | section: "9.3. Persistence; 9.7. TLS Connection Initiation" |
| K132 | OK | Heading 4.6.8.23 exists; stylesheet is an external resource link. | none |

## Card points with a problem

- S03 point 1: "exchange bytes reliably" is backed by K111, which is not in the card's rules. Fix: add K111 to `card.rules`.
- S05 point 4: "A response starts with version and status code" is in no listed rule (K115 covers only the request line). Fix: "The status code says what happened: 200 OK, 201 created, 204 nothing to send, 404 not found."
- S06 point 4: "over UDP" depends on the K121 fix.
- S07 point 3 (minor): "proof that it owns it" goes a little past K122, which only names CertificateVerify.
- S08 diagram: the "news" link goes from the server straight to the browser and skips the proxy, the thing this card is about. Fix: replace it with srv to px "news" and px to br "news".

## Cases

Answers for boundary and mistake cases were worked out from rule text before opening `expected.json`. All listed `expected.json` answers agree with them.

| family | boundary | mistake |
|---|---|---|
| dns-lookup | age-is-ttl: domain server only | tempting-root: domain server only |
| wrap-layers | last-router: link to Server, IP to Server, TCP, data | ip-next-router: link to R1, IP to Server, TCP, data |
| tcp-exchange | one-byte: server ACK 602 | first-fin: data 300 still sent, then ACK 908, FIN, ACK 909, TIME-WAIT |
| transport-pick | one-receiver-skip: UDP, needed: TCP | important-sounding: by the "lost" fact, not the name |
| http-message | head-found: 200, length 5, no body | delete-204: 204, no length, no body |
| loss-stall | just-before: app, style | streams-share-tcp: app, logo, menu |
| tls-flight | early: CH, early data, SH, EE, Fin, Fin | first visit: request after client Finished |
| push-channel | holding-proxy: long poll | live-but-one-way: SSE |
| page-load | age = life: ask CDN; age = TTL: ask resolver | load-10: resolver, CDN, no web server |

Problems:

- transport-pick (`solve.js` NAMES and `cases.json`): names are paired with "skip"/"needed" at random, so the set teaches that a Bank transfer (pick-boundary-one-receiver-skip), a Password change (pick-mixed-late), a Lab result (pick-mostly-skip) or a Doctor note (pick-tempting) may be lost and goes over UDP. The generator can also send an Invoice or Contract to 200 receivers as skippable. "Gas alarm: skip" is also doubtful. Fix: two name pools, as push-channel does: skippable readings (Room sensor, Cursor position, Weather tick, Voice frame, Step count, Heart rate, Typing notice, Gas reading) and must-arrive items (Invoice, Contract, Bank transfer, Password change, Lab result, Doctor note, Chess move, Door log, Poll vote); regenerate the fixed cases.
- push-channel: for "sends anytime" pages the answer is WebSocket, but no rule or ask says why long polling, or SSE plus ordinary requests, does not "work". Fix: ask "Everything a page sends and receives must use one channel. Give each page the first channel on the list that can do that."
- tls-flight (minor): the early-data flight leaves out EndOfEarlyData and assumes the server accepts the data, without saying so. Fix: add both to K125 as the game's simplification and mark it `simplified`.

## Titles and goals

- S09 goal ends "to the rendered page", but the challenge stops when the browser has the page. Fix: "Walk one request from the address bar until the browser has the page."
