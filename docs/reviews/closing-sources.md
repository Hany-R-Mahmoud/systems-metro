# Closing source check: RFC rules in L01, L02, L03, L04, L09

Checked 2026-12-23 against the RFC text on rfc-editor.org (Keenable, no prompt). Status from datatracker.ietf.org.

51 rules: 40 OK, 0 HEADING, 9 SECTION, 2 WRONG.

- Every section number and heading written in the rules exists in its RFC.
- One cited RFC is obsolete: RFC 8446, replaced by RFC 9846 (July 2026). No other cited RFC is obsoleted.
- For K122 to K125, SECTION means the citation points to the replaced document. Section numbers, headings and statements hold in RFC 9846.
- Updates seen and harmless here: RFC 9931 updates 9112 (early data around Upgrade and CONNECT). RFC 8899 updates 8085. RFC 8441 updates 6455 and matters for K126.

## Fixes to the source entry (L01 `ruleSources`)

Replace the `rfc8446` entry, and set `sourceId` to `rfc9846` in K122, K123, K124 and K125:

- `id`: `rfc9846`
- `publisher`: `IETF, RFC 9846 The Transport Layer Security (TLS) Protocol Version 1.3`
- `url`: `https://www.rfc-editor.org/rfc/rfc9846.html`
- `version`: `July 2026`

Outside this scope: L11 has its own `rfc8446-l11` entry (rule K1123, section `1. Introduction`). It needs the same move. Section 1 of RFC 9846 has the same heading and still covers confidentiality and integrity.

## Table

| Rule | Section as written | Verdict | Exact replacement |
|---|---|---|---|
| K101 | 5.3.1. Stub resolvers | OK | |
| K102 | 4.3.2. Algorithm | OK | |
| K103 | 5.3.3. Algorithm | SECTION | section: `5.3.2. Resources; 5.3.3. Algorithm` (discarding expired records is in 5.3.2) |
| K104 | 1.3.3. Terminology | OK | |
| K105 | 2.2. Model of Operation | OK | |
| K106 | 2.2. Model of Operation; 3.2. Discussion | OK | |
| K107 | 3.5. Establishing a Connection | OK | |
| K108 | 3.4. Sequence Numbers | OK | |
| K109 | 3.6.1. Half-Closed Connections | OK | |
| K110 | 3.6.1. Half-Closed Connections | OK | |
| K111 | 2.2. Key TCP Concepts | OK | |
| K112 | 3.3. Reliability Guidelines | SECTION | section: `3.1. Congestion Control Guidelines; 3.3. Reliability Guidelines` (congestion control is in 3.1) |
| K113 | 4. Multicast UDP Usage Guidelines | OK | |
| K114 | 2.1. Message Format | OK | |
| K115 | 3.2. Request Target | SECTION | section: `3. Request Line; 3.2. Request Target` (3 has the request line, 3.2 has Host) |
| K116 | 15. Status Codes | OK | |
| K117 | 6.3. Message Body Length | OK | |
| K118 | 9.3.2. Pipelining | OK | |
| K119 | 1.1. Prior Versions of HTTP | OK | |
| K120 | 2. HTTP/3 Protocol Overview | OK | |
| K121 | 1.2. Delegation to QUIC | OK | Optional: RFC 9000, `7. Cryptographic and Transport Handshake`, states the combined handshake more directly. |
| K122 | 2. Protocol Overview (RFC 8446) | SECTION | source: RFC 9846, section unchanged |
| K123 | 2. Protocol Overview (RFC 8446) | SECTION | source: RFC 9846, section unchanged |
| K124 | 2.2. Resumption and Pre-Shared Key (PSK) (RFC 8446) | SECTION | source: RFC 9846, section unchanged |
| K125 | 2.3. 0-RTT Data (RFC 8446) | SECTION | source: RFC 9846, section unchanged |
| K126 | 1.2. Protocol Overview | WRONG | statement: `Over HTTP/1.1, a WebSocket starts as an upgrade request. After the server accepts, either side can send messages at any time on the same connection.` Marked exact, but over HTTP/2 it starts with an extended CONNECT (RFC 8441, sections 4 and 5). |
| K128 | 2.1. Definition | OK | |
| K129 | 3.2. HTTP Streaming Issues | SECTION | section: `3.2. HTTP Streaming Issues; 5.3. Proxies` (the long-poll half is in 5.3). Statement unchanged. |
| K130 | 4. Constructing Responses from Caches | OK | |
| K131 | 9.3. Persistence; 9.7. TLS Connection Initiation | OK | |
| K201 | 9.3. Method Definitions | OK | |
| K202 | 9.3.3. POST | OK | |
| K203 | 9.3.4. PUT | OK | |
| K204 | 2. The PATCH Method | OK | |
| K205 | 15. Status Codes | OK | |
| K206 | 15. Status Codes | OK | |
| K207 | 15. Status Codes | OK | |
| K208 | 9.2.1. Safe Methods | OK | |
| K209 | 9.2.2. Idempotent Methods | OK | |
| K210 | 2. The PATCH Method | OK | |
| K211 | 9.2.2. Idempotent Methods | OK | |
| K222 | 9.3.3. POST | SECTION | section: `9.3.1. GET; 9.3.3. POST` (the GET half is in 9.3.1) |
| K227 | 4. 429 Too Many Requests | OK | |
| K323 | 5.2.2.7. private | WRONG | statement: `Marking a response private bars shared caches, a CDN edge among them, from keeping it, so every request that reaches an edge for it goes on to the origin.` As written it says every request reaches the origin, but a browser's own copy may answer (same section, and K402). The `cdn-path` answers do not change. |
| K401 | 1. Introduction | OK | |
| K402 | 5.2.2.7. private | OK | |
| K403 | 5.2.2.5. no-store | OK | Note only: the section lets the `must-understand` directive override `no-store` in some cases. The game leaves that out. |
| K407 | 4.2.1. Calculating Freshness Lifetime | OK | |
| K408 | 4.3. Validation | OK | |
| K416 | 3. The stale-while-revalidate Cache-Control Extension | OK | |
| K909 | 9.2.2. Idempotent Methods | OK | |

## K129 against RFC 6202

1. **Does the RFC contradict the rule?** No. Section 3.2 says an intermediary may buffer a whole response and that streaming then fails. Section 5.3 says "Most proxies work well with HTTP long polling", because each response is complete. Section 2 describes long polling as a complete response per event or timeout.
2. **Is it marked as the game's simplification?** Yes. `boundary` is `simplified`, and the statement says it is what this game counts.
3. **Does it claim more than the RFC supports?** No. It is not a guarantee in the RFC: section 5.5 warns that a proxy may time out a long wait (504), section 5.6 says intermediaries treat long polls as ordinary requests, so caching needs to be switched off, and section 5.3 warns that reverse proxies sharing server connections can be starved. None of these is about holding a response until it is complete.

No replacement statement is needed. K129 is used only by `push-channel` (`family.json` and all eight cases in `cases.json`); a section change touches no answer. No case there has a page that both sends and sits behind a holding proxy.

## Could not open or not checked

- Nothing failed to open; the built-in web fetch was not needed.
- RFC 8441 was read up to the start of section 8; sections 4 and 5, which this check relies on, are whole.
- RFC text came from Keenable's copy of the page. Status headers were re-read within 24 hours.
- Only each rule's `statement`, `section` and source were checked, not its `misconception` line as a separate claim.
