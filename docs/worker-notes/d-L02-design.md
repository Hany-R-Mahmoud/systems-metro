# L02 family designs (API Line)

Read with `docs/plan-d.md` sections 2, 3 and 6 and `docs/template-views.md`. Rules: `content/knowledge/L02.json`; K5 is the gold rule.

Common to all: tag = family name. No `play()`. `solve` returns `{answer, rule or rules, ...detail}` with `answer` in the template's shape, so `view.expect` is not needed. Inputs reach the screen through `facts`, `strips` or the diagram; derived display text goes in `case.board`. Lists of items or tiles are stored shuffled. Ids: letters, digits, hyphens. `ask` ≤110 and never states the deciding rule; node and tile labels ≤18, bin and dial labels ≤24. No title or goal in the curriculum needs a correction.

Suggested split. Writer A: the first six. Writer B: the other five.

| # | Family | Template | Station |
|---|---|---|---|
| 1 | api-method-pick | mark (parts) | S01 |
| 2 | status-class | sort | S02 |
| 3 | repeat-effect | dial | S03 |
| 4 | page-next | order | S04 |
| 5 | client-break | mark | S05 |
| 6 | grpc-shape | sort | S06 |
| 7 | shared-cache-answer | mark | S06 |
| 8 | graphql-fields | mark | S07 |
| 9 | bucket-gate | sort | S08 |
| 10 | event-arrival | order | S09 (journey) |
| 11 | webhook-retry | trace | S09 (journey) |

## 1. api-method-pick (mark, parts): K201 K202 K203 K204

- Inputs: `resource` (note, task, book, photo, order), `situations`: 4 `{id, kind, text}`. Kinds and method: `read` GET; `create-server` (server picks the address) POST; `create-named` (caller picks the address) PUT; `replace` (full new copy) PUT; `change` (send only the changed field) PATCH; `remove` DELETE.
- View: facts "1".."4" = situation texts; items GET, POST, PUT, PATCH, DELETE (ids lower case); parts "1".."4", each `max: 1`. Ask: "For each situation, tap the method to send."
- Example: 1 "Store a logo file under a name you choose"; 2 "Change only the title of note 7, sending just that"; 3 "Add a note; the server picks its number"; 4 "Remove note 7". Answer `{"parts":[["put"],["patch"],["post"],["delete"]]}`.
- Seed: resource, which 4 kinds (always at least one of `change` or `create-named`), order, wording.
- Boundary: `create-named` is PUT, not POST. Mistake: PUT for `change`.
- Each text must state who picks the address, or whether the full copy or only a field is sent.

## 2. status-class (sort): K205 K206 K207

- Bins: `s2` "2xx success", `s3` "3xx redirect", `s4` "4xx caller fault", `s5` "5xx server fault".
- Pool (label ≤18; the oracle keys on the text):
  - 2xx: "Order is saved", "Profile sent back", "Deleted, no body", "Job queued, later"
  - 3xx: "Page has new home", "Use your own copy", "Result is at /r/9", "Use /tmp this time"
  - 4xx: "Body is not JSON", "Login is missing", "No such item", "Too many requests", "Method not allowed"
  - 5xx: "Code crashes", "Down for repairs", "Upstream silent", "Not built yet"
- Ask: "Drop each outcome into its status class."
- Example: "Order is saved", "Page has new home", "Login is missing", "Code crashes", "Too many requests" give s2, s3, s4, s5, s4.
- Seed: 5 to 8 items, at least one per bin, order. Pool family: 20 distinct seeds are enough; say so in `replay`.
- Boundary: "Use your own copy" (304) is 3xx, not a failure. Mistake: "Code crashes" as 4xx because the client sent the request.

## 3. repeat-effect (dial): K208 K209 K210

- Inputs: `notesStart` (2 to 6, numbered from 1), `stockStart` (3 to 12, one item), `log`: 4 to 6 lines `{op, times}` applied top to bottom. Ops: `post` adds one note each time; `delete N` removes note N if it is there; `get` changes nothing; `put V` sets stock to V; `patch D` adds D to stock each time.
- View: facts "Notes at start", "Stock at start", "Each accepted POST" "makes a new note"; strip "Requests, in order" with items labelled "POST /notes", "DELETE /notes/2", "PUT stock = 5", "PATCH stock +2", "GET /notes", sub "×3". Dials `notes` "Notes at end" (0 to 20) and `stock` "Stock at end" (0 to 40), start 0. Ask: "Set what the server holds after every copy arrives."
- Example: notes 4, stock 10; POST ×3, DELETE 2 ×2, PUT 5 ×3, PATCH +2 ×2, GET ×4. Answer `{"notes":6,"stock":9}` (4+3−1; 5+2+2).
- Seed: starts, ops, repeat counts, order. Keep both answers in range and above 0.
- Boundary: a second DELETE of the same note changes nothing. Mistake: counting a repeated POST or PATCH once.

## 4. page-next (order): K212 K213 (K214 is on the card only)

- Inputs: `pageSize` (2 or 3), `list` (ids at page 1 time, newest first, higher id = newer), `added` (ids put on top before page 2), `removed` (ids deleted before page 2), `method` `offset` or `cursor`.
- Run: page 1 = first `pageSize` of `list`. Now = `added` newest first, then `list` without `removed`. Offset: skip `pageSize` rows of now, take `pageSize`. Cursor: rows of now with id below the last id of page 1, take `pageSize`.
- View: facts "Method" (offset or cursor), "Page size", "Added on top", "Deleted"; strip "List at page 1" (rows, newest first). Tiles "Row 14" for every id in `list` or `added`, at most 8. Ask: "Put the rows of page 2 in order. Leave the other rows unused."
- Example: list 16,15,14,13,12; size 2; added 17,18; offset. Now 18 down to 12; skip 2 gives `["r16","r15"]` (repeats). Cursor after 15 gives `["r14","r13"]`.
- Deletion example: removed 16, offset gives `["r13","r12"]` (row 14 missed); cursor gives `["r14","r13"]`.
- Seed: ids, size, method, adds, deletes. Page 2 must always be full.
- Boundary: nothing changes between requests, so both methods agree. Mistake: with offset after an insert, choosing the rows that follow page 1. Include a case where the cursor row itself is deleted (still works: compare by value).

## 5. client-break (mark): K215 K216 K217 (K218 on the card)

- Inputs: `clients`: 3 or 4 `{id, name, sends[], reads[]}`; `changes`: 2 or 3 `{kind, field, to?}`. All clients call the same create request. Sent fields: item, qty (all send them), optional note or coupon. Reply fields: id, total, status.
- A client breaks if it reads a reply field that is removed, renamed or retyped, or does not send a field that is now required. `add-reply` and `add-optional` break nobody.
- View: facts one per client (label = name, value "sends note; reads id, total") plus "Every client sends" "item, qty"; strip "This release" (label such as "rename total", sub "to amount"; "require note"; "retype status"; "add currency", sub "in reply"). Items = client names. Ask: "Tap each client this release breaks."
- Example: Web sends note, reads id, total. Kiosk reads id, status. Bot sends note, reads id. Till reads total. Changes: rename total to amount; require note; add reply currency. Answer `["web","kiosk","till"]`.
- Seed: client needs, changes. Always at least one broken and one unbroken.
- Boundary: an addition plus one change that hits one client only. Mistake: marking everyone, or a client that already sends a newly required field.

## 6. grpc-shape (sort): K220 (K219 on the card)

- Bins: `u` "Unary", `ss` "Server streaming", `cs` "Client streaming", `bi` "Bidirectional".
- Items "Call A".."Call E"; facts "A".."E" describe each with message counts in words. Five calls fit a phone. Ask: "Sort each call into its shape."
- Pool (oracle keys on the text):
  - unary: "One user id in, one profile back", "One cart in, one total back", "One photo in, one caption back", "One question in, one yes or no back"
  - server: "One subscribe in, prices keep coming", "One search in, results arrive one by one", "One job id in, many progress notes back", "One city in, weather updates keep coming"
  - client: "Many readings sent, one average back", "A file sent in parts, one receipt back", "Log lines sent one by one, one count back", "Many map points sent, one distance back"
  - both: "Both people keep sending chat lines", "Audio parts go up as captions come down", "Each player keeps sending and receiving moves", "Edits keep flowing both ways"
- Example: A profile, B prices, C average, D chat, E cart give u, ss, cs, bi, u.
- Seed: 5 pool items with at least 3 bins used, order. Pool family: 20 distinct seeds are enough.
- Boundary: one large message is still unary (put it in a case `note`, with a pool text that says so if you add one). Mistake: swapping server and client streaming.

## 7. shared-cache-answer (mark): K222 K5 K221

- Inputs: `calls`: 5 or 6 `{id, method, path, age (null = no stored copy), lifetime}`. Resource calls are GET /menu, /stock, /hours, /price. gRPC calls are POST /Menu/Get, /Shop/GetStock, /Cart/Add (label ≤18).
- A call is answered from the cache only if it is a GET, has a stored copy, and age < lifetime.
- View: strip "Calls arriving now" (label = method and path, sub "20s old, 60s life" or "no copy"); items = the same calls, label = method and path. Fact "Cache": "shared, in front of the service". Ask: "Tap each call the cache can answer without asking the service."
- Example: GET /menu 20/60; POST /Menu/Get 20/60; GET /stock 30/30; GET /hours 5/300; POST /Cart/Add 1/60; GET /price none. Answer: GET /menu and GET /hours.
- Seed: ages, lifetimes, which calls. Paths unique within a case; at least one marked and one not.
- Boundary: age equal to lifetime is stale. Mistake: marking a gRPC call that only reads.

## 8. graphql-fields (mark): K223 K224

- Schemas (10 paths each):
  - order: order, order.id, order.total, order.status, order.buyer, order.buyer.name, order.buyer.email, order.items, order.items.title, order.items.price
  - book: book, book.title, book.year, book.pages, book.author, book.author.name, book.author.city, book.reviews, book.reviews.stars, book.reviews.text
  - trip: trip, trip.date, trip.fare, trip.distance, trip.driver, trip.driver.name, trip.driver.rating, trip.stops, trip.stops.city, trip.stops.time
- Inputs: `schema`, `wanted`: 1 to 4 leaf paths the screen shows. Answer: the set of wanted paths and all their ancestors.
- View: facts one per object type ("order has": "id, total, status, buyer, items"; "buyer has": "name, email"; "items have": "title, price") plus "Screen shows": the wanted values in words. Items = the 10 paths, ids with hyphens. Ask: "Tap the fields the query has to name for this screen."
- Example: order, screen shows total and buyer name: `["order","order-total","order-buyer","order-buyer-name"]`.
- Seed: schema and wanted leaves (well over 60).
- Boundary: one deep value needs three marks. Mistake: marking only the leaves, or an object with all its fields.

## 9. bucket-gate (sort): K225 K226 (K227 on the card)

- Inputs: `capacity` (1 to 4), `refill` (1 or 2 per second), `times`: 5 to 8 whole seconds, not decreasing, first is 0.
- Run: bucket starts full. At each whole second after 0 add `refill`, up to `capacity`. Then serve that second's requests in listed order: with a token it passes and takes it; with none it is refused.
- View: facts "Bucket holds", "Refill" ("1 per second, on the second"), "At 0 s" ("full"); items "#1 at 0 s"; bins `pass` "Passes", `no` "429". Ask: "Sort each request: does it pass or get a 429?"
- Example: capacity 2, refill 1, times 0,0,0,1,1,6,6,6 give pass, pass, no, pass, no, pass, pass, no.
- Seed: capacity, refill, times. At least one pass and one refusal.
- Boundary: a request at the second a token lands passes. Mistake: saving up tokens over a long pause (the last request above).

## 10. event-arrival (order): K228

- Inputs: `pollEvery` (20, 30 or 60 s; polls at P, 2P, …), `events`: 2 or 3 `{name, at}` from paid, shipped, refund, billed, signup; no `at` on a multiple of P.
- Run: the webhook arrives at `at`. Polling sees an event at the first poll after `at`. A poll that finds several hands them over oldest first.
- View: facts "Polls every" "30 s, first at 30 s", "Delay on the wire" "none", "One poll lists" "oldest event first"; strip "Events happen" (label name, sub "at 12 s"). Tiles "Hook: paid" and "Poll finds paid" for each event (at most 6). Ask: "Put what reaches you in order, first to last."
- Example: P 30, paid 12, shipped 41, refund 50: Hook: paid (12), Poll finds paid (30), Hook: shipped (41), Hook: refund (50), Poll finds shipped (60), Poll finds refund (60).
- Seed: P, names, times. Not every case may come out as hook and poll simply alternating.
- Boundary: an event 1 s after a poll waits almost a whole period. Mistake: placing each poll tile right after its hook.

## 11. webhook-retry (trace): K229 K230 K231

- Diagram: nodes `sender` (service, "Sender"), `receiver` (gateway, "Receiver"), `seen` (database, "Seen ids"), `queue` (queue, "Work queue"); links sender–receiver, receiver–seen, receiver–queue (usable both ways). `start` "sender".
- Inputs: `maxTries` (2 to 4), `tries`: up to `maxTries` of `down`, `lost` (handled, reply never arrives), `ok`; `seenBefore` (the id was handled earlier).
- Path per try: `down`: receiver, sender. Otherwise: receiver, seen, receiver, then queue, receiver only if the id is new (it is then recorded), then sender. Stop after the first `ok` or after `maxTries`.
- View: facts "Sender tries" ("at most 3 times"), "This event id" ("new" or "already stored"), "Every try" ("ends back at the sender"), "Reply leaves" ("after the receiver is done"); strip "What happens" (label "Try 1", sub "receiver down" / "reply lost" / "gets through"). Ask: "Trace every try until the sender stops."
- Example: tries down, lost, ok; new id: sender, receiver, sender, receiver, seen, receiver, queue, receiver, sender, receiver, seen, receiver, sender.
- Seed: maxTries, outcomes, seenBefore (over 100 distinct).
- Boundary: reply lost on the last try: job queued once, sender gives up. Mistake: queueing again on the retry.

## Rule evidence (source section, and what to look for)

Source ids in the knowledge file end in `-l02`.

| Rule | Source | Section | Pointer |
|---|---|---|---|
| K201 | RFC 9110 | 9.3 Method Definitions | GET transfers representation; DELETE removes association |
| K202 | RFC 9110 | 9.3.3 POST | target processes it; creating a resource |
| K203 | RFC 9110 | 9.3.4 PUT | create or replace with enclosed state |
| K204 | RFC 5789 | 2 The PATCH Method | instructions, not a new version |
| K205 | RFC 9110 | 15 Status Codes | first digit; treat as x00 |
| K206 | RFC 9110 | 15.3, 15.4 | accepted; further action needed |
| K207 | RFC 9110 | 15.5, 15.6 | client seems wrong; server knows it |
| K208 | RFC 9110 | 9.2.1 Safe Methods | essentially read-only |
| K209 | RFC 9110 | 9.2.2 Idempotent Methods | same intended effect |
| K210 | RFC 5789 | 2 The PATCH Method | neither safe nor idempotent |
| K211 | RFC 9110 | 9.2.2 Idempotent Methods | automatic retry after failure |
| K212 | Slack pagination | Offsets | writes between pages: repeats, skips |
| K213 | Slack pagination | Cursors | rows after a reference point |
| K214 | Slack pagination | Cursors | unique sequential column; no page jump |
| K215 | AIP-180 | Adding components | additions fine; new required fields break |
| K216 | AIP-180 | Removing or renaming components | rename is remove plus add |
| K217 | AIP-180 | Semantic changes (also Changing the type of fields) | behaviour callers rely on |
| K218 | AIP-185 | API Versioning | new major version, transition period |
| K219 | gRPC core concepts | Service definition | methods, parameters, return types |
| K220 | gRPC core concepts | Service definition | four kinds, message counts |
| K221 | gRPC over HTTP2 | Requests | method POST; path of service and method |
| K222 | RFC 9110 | 9.3.3 POST (also 9.3.1 GET) | cached POST reply cannot satisfy POST |
| K223 | GraphQL October 2021 | 2.4 Selection Sets | exactly that information |
| K224 | GraphQL October 2021 | 5.3.3 Leaf Field Selections | scalars none, objects some |
| K225 | EC2 API throttling | Request rate limiting | refill; full bucket discards |
| K226 | EC2 API throttling | Request rate limiting | one token per request; throttled |
| K227 | RFC 6585 | 4. 429 Too Many Requests | Retry-After optional |
| K228 | Paystack webhooks vs polling | How polling works (and How webhooks work) | keeps asking; pushes on change |
| K229 | Stripe webhooks | Automatic retries | growing back-off, limited period |
| K230 | Stripe webhooks | Quickly return a 2xx response | before complex logic |
| K231 | Stripe webhooks | Handle duplicate events | log event ids |

Simplifications the game adds (rules marked `simplified`, or stated as facts on screen): patches list only changed fields; the bucket refills on whole seconds; no network delay; success is a 2xx the sender receives.
