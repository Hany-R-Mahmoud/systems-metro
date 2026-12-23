# Originality review: L01

Checked: 210 sentences (61 rule, 32 misconception, 14 source summary, 80 card, 1 goal, 22 ask and replay), plus diagram, tile and item labels. Flags: 7. No run of seven or more shared words found (by eye against fetched extracts, not by script).

Only one row quotes its source; the others give the pointer and what is mirrored.

| # | Where | Our text | Too close to | Replacement |
|---|---|---|---|---|
| 1 | `knowledge/L01.json` K111 statement | "TCP gives programs a reliable byte stream delivered in order: missing data is sent again, and later bytes wait for it." | RFC 9293 §2.2, first sentence: "TCP provides a reliable, in-order, byte-stream service to applications." First clause is that sentence with words swapped. | Bytes sent over TCP reach the receiving program complete and in order. If some go missing, TCP sends them again and holds the later ones back. |
| 2 | K114 statement | "An HTTP/1.1 message is a start line, then header lines, then one empty line, then an optional body." | RFC 9112 §2.1, first sentence: same sentence frame and part order, verbs and joiners swapped. | Reading an HTTP/1.1 message from the top, you meet the start line and any header lines. A blank line closes the headers, and a body may come after it. |
| 3 | `lines/L01/L01-S05.json` point 2 | "A message is a start line, then header lines, then one empty line, then a body if there is one." | Same source sentence as row 2. | The start line comes first. Headers follow, and a blank line closes them before any body begins. |
| 4 | K117 statement, sentence 2 | "A 204 or 304 response, and any response to HEAD, ends at the empty line with no body." | RFC 9112 §6.3, item 1: same list of cases, then end at the empty line, then no body. | For a 204, a 304 or any answer to HEAD, stop reading at the blank line: there is no body to wait for. |
| 5 | K124 statement | "When a TLS 1.3 session resumes with a pre-shared key that authenticates the server, the server sends no Certificate and no CertificateVerify." | RFC 8446 §2.2, the sentence on PSK authentication after Figure 3: same condition then same "no X and no Y" main clause. | In a resumed TLS 1.3 session the pre-shared key is what proves who the server is, so Certificate and CertificateVerify are left out of its reply. |
| 6 | K109 statement, sentence 1 (minor) | "Each direction of a TCP connection closes separately with a FIN that the other side acknowledges." | RFC 9293 §3.6.1, first paragraph, the clause on the two directions closing: same frame, synonyms swapped. | A TCP connection is shut one way at a time: each side sends its own FIN and has it acknowledged. |
| 7 | K128 statement, and the matching clause in S08 point 4 | "In long polling the server holds a request until there is news or a timeout, sends a complete response, and the client then sends a new request." | RFC 6202 §2.1, life cycle steps 2 to 4: same three steps in the same frame, words swapped. | K128: Long polling keeps one question waiting: the reply leaves only when there is news or time runs out, arrives whole, and the client asks again. S08 point 4: Long polling: a question waits at the server. When news arrives, a whole reply goes back and the client asks again. |

## Other checks

- Diagrams: compared with RFC 791 Figure 2, RFC 1122 §1.3.3 schematics, RFC 9293 Figure 6 and RFC 8446 Figure 1. None mirrored; S03 and S07 share only the protocol's own message names and order. Figures in the other sources were not viewed.
- Names, logos, examples: no course, publisher or real transit system. Hosts are `example.com` and `.test` names.
- Borderline, not flagged: K126 sentence 2 (RFC 6455 §1.2, the usual way to say two-way sending); K108 "next sequence number expected" (term of art).
- K5 (used by L01-S09) is a gold rule, outside this line's knowledge file; not reviewed.
