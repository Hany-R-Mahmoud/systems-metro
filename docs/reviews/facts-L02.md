# Fact review, line L02

Read 2026-12-23. Sources opened with Keenable. Also RFC 9110 and 9111 as plain text.

Counts: OK 29, WRONG 0, UNSUPPORTED 1, SECTION 1.

## Rules

| id | verdict | evidence | exact fix |
|---|---|---|---|
| K201 | OK | 9.3 defines GET as a read of the current state and DELETE as removal. No action word in the path is marked as this game's choice. | none |
| K202 | OK | 9.3.3: the target handles the data by its own rules; creating a resource not yet named is one listed use. | none |
| K203 | OK | 9.3.4: create or replace with what was sent. The RFC also allows a partial PUT with Content-Range. | optional: boundary `simplified` |
| K204 | OK | RFC 5789 section 2: PUT carries a new version, PATCH carries change instructions. | none |
| K205 | OK | 15: a client must understand the class of an unknown code. | none |
| K206 | OK | 15.4 supports the 3xx half. The 2xx half is in 15.3, outside the named section. | optional: section `15. Status Codes` |
| K207 | OK | 15.5 supports the 4xx half. The 5xx half is in 15.6. | optional: section `15. Status Codes` |
| K208 | OK | 9.2.1: safe means read-only. PATCH is confirmed not safe by RFC 5789. | none |
| K209 | OK | 9.2.2: PUT, DELETE and safe methods; replies may differ. | none |
| K210 | OK | RFC 5789: not idempotent, but a request can be built to be. | none |
| K211 | OK | 9.2.2: automatic retry for idempotent requests; others only with proof that it is harmless. | none |
| K212 | OK | "Offsets": writes move the window, so rows repeat or are skipped. | none |
| K213 | OK | "Cursors": results after a pointer. The page's own example points at the next unread row and includes it, so "last row received" is our convention. | boundary `simplified`; "New rows before the mark do not shift it." |
| K214 | OK | "Cursors": unique ordered column, no jump to a page. | none |
| K215 | OK | "Adding components": additions allowed, new required request fields are not. | none |
| K216 | OK | "Removing or renaming components": both break; a rename is remove plus add. | none |
| K217 | UNSUPPORTED | "Semantic changes" gives only the general idea. Type changes are under "Changing the type of fields". Making an optional field required is not stated in AIP-180 (only new required fields, under "Adding components"). AIP-203 "Backwards compatibility" states it. | section `Changing the type of fields` for the type half; add source AIP-203 (https://google.aip.dev/203, "Backwards compatibility") for the "now must send" half, splitting the rule if one rule needs one source |
| K218 | OK | AIP-185: major versions, a transition period with both working, deprecation before shutdown. | none |
| K219 | OK | "Service definition": methods with parameters and return types, called remotely. | none |
| K220 | OK | Same section lists the four kinds; directions match. | none |
| K221 | OK | "Requests": method POST, path /Service-Name/method name. | none |
| K222 | OK | 9.3.3: a POST cannot be satisfied by a cached POST reply. The GET half is in 9.3.1. K5 (card S06) matches RFC 9111 4.2. | none |
| K223 | OK | 2.4: the operation receives what it selects and nothing more. | none |
| K224 | OK | 5.3.3: scalar and enum take no subfields; objects must. | none |
| K225 | OK | "Request rate limiting": capped bucket, set refill, overflow discarded. | none |
| K226 | OK | Same section: one token per request, throttled when exceeded. | none |
| K227 | OK | RFC 6585 section 4: 429, Retry-After optional. | none |
| K228 | SECTION | The page has no "How polling works" heading (live read; headings are the title and "In a nutshell"). Its text does support the rule. | section `Webhooks vs polling` |
| K229 | OK | "Automatic retries": exponential backoff, gives up after up to three days. | none |
| K230 | OK | "Quickly return a 2xx response": before slow logic. | none |
| K231 | OK | "Handle duplicate events": log ids, skip logged ones. | none |

## Card points with a problem

| where | problem | exact fix |
|---|---|---|
| S01 point 3 | "POST hands data to a collection" is narrower than K202: the target need not be a collection. | "POST hands data to the target to handle. To add an item when the server is to pick the address, POST to the collection." |
| S07 point 5 | "fields the screen never shows do not belong": parent objects are not shown, yet must be named. | "... and values the screen never shows do not belong." |

## Cases and family text with a problem

Hand answers (boundary and mistake case of all 11 families) matched `expected.json`. `solve.js` matches `expected.json` on every case. Boards match case data.

| where | problem | exact fix |
|---|---|---|
| grpc-shape pool; cases 01(c), 03(d), 04(c), 06(b), 08(a) | "Many readings sent, one average back" and "Many map points sent, one distance back" do not say many messages. One message holding a list would be unary, which case 02 teaches. | "Readings sent one at a time, one average back" and "Map points sent one by one, one distance back", in `solve.js` POOL and `cases.json` |
| status-class pool; cases 03(i4), 06(i4) | "Result is at /r/9" also fits 201 Created with Location (2xx). Keyed as 3xx only. | "Go to /r/9 to get it", in `solve.js` POOL and `cases.json` |
| webhook-retry `family.json` fact | "Reply leaves: after the receiver is done" reads like "finish all work first", the mistake K230 corrects. | "after the id check and queueing" |
| client-break strip sub, `solve.js` `onStrip`; cases 03, 05 | "optional, sent" is unclear. | "optional, in request" |

## Station titles and goals

No inaccurate title or goal found (`data/curriculum.json`).
