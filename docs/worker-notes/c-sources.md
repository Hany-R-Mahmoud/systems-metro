# Source notes, lead C

## K1123 (line 11): TLS source, read 2026-12-23

Opened: https://www.rfc-editor.org/rfc/rfc9846.html with Keenable `fetch_page_content`
(first 12,000 characters: abstract, status, section 1 up to the start of what follows 1.3).

Document: RFC 9846, "The Transport Layer Security (TLS) Protocol Version 1.3", July 2026,
Standards Track. Its abstract says it obsoletes RFC 8446 (the earlier TLS 1.3), along with
RFC 5246, 5077, 6961, 7627 and 8422.

Headings read, in our words:

- `1. Introduction`: TLS exists to give two peers a secure channel. Once it is set up, only
  the two ends can see the data sent over it, and an attacker cannot alter that data without
  being noticed. This is meant to hold even against someone who controls the whole network.
  The length of the data is not hidden.
- `1.1. Conventions and Terminology`: a connection is a transport-layer link between two
  endpoints, the client and the server.
- `1.2. Relationship to RFC 8446`: a small, backward-compatible update that keeps version
  number 1.3, tightens some requirements and clarifies wording.

K1123, part by part:

| Part of the rule | Where |
|---|---|
| protects data on the way, between two ends of one connection | 1 (channel between two peers); 1.1 (connection) |
| others cannot read it | 1, confidentiality |
| others cannot change it unnoticed | 1, integrity |

The misconception (protection continues after arrival) is ruled out because the endpoints
see the data; the RFC promises nothing about what they do with it.

Result: rule text unchanged, section stays `1. Introduction`, only the source entry moved
from RFC 8446 to RFC 9846. No card point or answer is affected.

## Earlier the same day (from that worker's report)

- K1130: RFC 6265 has no SameSite. Its revision does, draft-ietf-httpbis-rfc6265bis-22 (1 December 2025, no RFC number yet): `4.1.2.7. The SameSite Attribute`, `5.6.7.1. "Strict" and "Lax" enforcement`, `5.7. Storage Model`. It says what the rule says. Update the link once the RFC is published.
- K1232: AWS Lambda pricing page, `Provisioned Concurrency Pricing`: copies stay started and ready, and are paid for by amount and time.
