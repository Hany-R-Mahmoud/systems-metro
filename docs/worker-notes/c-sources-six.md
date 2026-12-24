# Sources for the six new stations' rules

Checked 2026-12-24. Nine model rules; no rule is left without a page. Reused: `raft-paper` (L08), `aws-lambda-scaling` (L12); add K831 and K1233 to their `scope`.

## K133

```json
{
  "id": "K133",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "HTTP/1.1 without pipelining or resumption. Every connection opens at the same moment; server time, sending time, loss and name lookup are left out.",
  "statement": "New HTTPS takes a round trip for TCP, one for TLS 1.3, one for the page. Connections opened together then fetch one file each at a time: file rounds are files divided by connections, rounded up. No loss, sending or name lookup.",
  "misconception": "A new HTTPS connection brings the page after a single round trip.",
  "sourceId": "mdn-page-load-l01",
  "section": "TCP handshake; TLS negotiation; Response",
  "dependsOn": [
    "K107",
    "K118",
    "K122",
    "K131"
  ]
}
```

```json
{
  "id": "mdn-page-load-l01",
  "publisher": "MDN Web Docs, Mozilla",
  "url": "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work",
  "version": "read 2026-12-24",
  "summary": "The round trips a new connection takes before the first request.",
  "scope": "K133"
}
```

Says a new TCP connection plus a full TLS 1.3 handshake take two round trips before the browser can make the request, then the request brings the HTML. Does not carry: one file at a time (MDN connection management page and RFC 9112 9.3.2, which allows pipelining), the rounds formula, all connections opening at once, the omissions.

## K233

```json
{
  "id": "K233",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "Steady polling on a fixed interval; network and server time are left out, and every poll asks for at least one page.",
  "statement": "A client that polls hears news at its next poll, so news can wait one whole interval. Shorter intervals mean more requests: clients divided by the interval, times the pages each poll needs. Leaves out network and server time.",
  "misconception": "Polling more often costs nothing extra when there is little news.",
  "sourceId": "rfc6202-l02",
  "section": "1. Introduction; 2.1. Definition",
  "dependsOn": [
    "K228"
  ]
}
```

```json
{
  "id": "rfc6202-l02",
  "publisher": "IETF, RFC 6202",
  "url": "https://www.rfc-editor.org/rfc/rfc6202.html",
  "version": "April 2011",
  "summary": "Why periodic polling trades delay of news against request load.",
  "scope": "K233"
}
```

Says data waits until the next poll request arrives, and that server and network cost depends strongly on how much delay the client accepts. Does not carry: the clients / interval times pages formula, or 'one whole interval' as the bound (it follows from waiting for the next poll).

## K234

```json
{
  "id": "K234",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "The time of one page is a fixed base plus a fixed time for each item asked for.",
  "statement": "A bigger page can mean fewer requests, but each one takes longer to answer. The model gives a page a fixed base time plus a fixed time for each item asked for, and nothing else.",
  "misconception": "A bigger page is always faster because it saves requests.",
  "sourceId": "gcp-fhir-paging-l02",
  "section": "Design options",
  "dependsOn": [
    "K213",
    "K233"
  ]
}
```

```json
{
  "id": "gcp-fhir-paging-l02",
  "publisher": "Google Cloud, Cloud Healthcare API documentation",
  "url": "https://docs.cloud.google.com/healthcare-api/docs/how-tos/best-practices-fhir-search",
  "version": "read 2026-12-24",
  "summary": "A larger page size raises the time of each fetch and lowers the number of fetches.",
  "scope": "K234"
}
```

Says a larger page size raises the latency of each page fetch while needing fewer fetches to get the whole set (for one search API). Does not carry: the fixed time per item and the base time, which are the model's own.

## K831

```json
{
  "id": "K831",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "Full batches and steady writes; follower replies and heartbeats are left out.",
  "statement": "The leader sends each batch to every follower: its messages per second are writes per second divided by batch size, times the followers. Assumes full batches and leaves out replies and heartbeats.",
  "misconception": "Adding followers adds no work for the leader.",
  "sourceId": "raft-paper",
  "section": "5.3 Log replication; Figure 2",
  "dependsOn": [
    "K814"
  ]
}
```

Says the leader sends AppendEntries to each of the other servers, one call may hold several entries for efficiency, and heartbeats are the same call with none. Does not carry: the messages per second formula or full batches. Extend raft-paper scope with K831.

## K832

```json
{
  "id": "K832",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "Steady writes, a batch sent only when full, equally fast nodes, and a leader that saves while its followers do.",
  "statement": "The first write in a batch waits for it to fill. The entry then needs one save and, with followers, one round trip to a majority. Assumes steady writes, equal followers and a leader that saves while they do.",
  "misconception": "A bigger batch speeds up every write.",
  "sourceId": "etcd-performance-l08",
  "section": "Understanding performance",
  "dependsOn": [
    "K814",
    "K817",
    "K831"
  ]
}
```

```json
{
  "id": "etcd-performance-l08",
  "publisher": "etcd documentation",
  "url": "https://etcd.io/docs/v3.5/op-guide/performance/",
  "version": "read 2026-12-24",
  "summary": "Commit time is bounded by the round trip between members and the disk save; batching raises throughput.",
  "scope": "K832"
}
```

Says the least time for a request is the round trip between members plus the disk save, and that etcd batches requests to raise throughput. Does not carry: waiting for a batch to fill (the model's own choice; etcd says nothing of it), the majority (K814, K817), equal followers, the parallel saves.

## K1030

```json
{
  "id": "K1030",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "One fixed random rate for all traces; the kept share is treated as exact, though real counts vary and rare kinds vary most.",
  "statement": "Sampling at one fixed random rate, without looking at the outcome, keeps about that share of each kind of trace, rare slow ones too. The model treats the share as exact; a few real traces can stray far from it.",
  "misconception": "A small random sample still keeps every slow request.",
  "sourceId": "otel-sampling-l10",
  "section": "Head Sampling",
  "dependsOn": [
    "K1011"
  ]
}
```

```json
{
  "id": "otel-sampling-l10",
  "publisher": "OpenTelemetry documentation",
  "url": "https://opentelemetry.io/docs/concepts/sampling/",
  "version": "2025-10-16",
  "summary": "Head sampling decides early, at a set rate, without looking at the whole trace.",
  "scope": "K1030"
}
```

Says head sampling decides early without looking at the whole trace, commonly at a set percentage by trace ID, keeps a representative sample, and cannot make sure every error trace is kept. Does not carry: 'the same share of rare slow ones' in those words (it follows from a random rate), or treating the share as exact.

## K1134

```json
{
  "id": "K1134",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "Averages only: waiting and bursts are left out, and work is assumed to split freely over the servers.",
  "statement": "Work per second is jobs arriving each second times the time each takes, added over the kinds of job. Servers need at least that much work time each second. Leaves out waiting and bursts.",
  "misconception": "Only the number of requests matters, not how long each one keeps a server busy.",
  "sourceId": "denning-buzen-l11",
  "section": "1. The basis for operational analysis (utilization law)",
  "dependsOn": [
    "K1107"
  ]
}
```

```json
{
  "id": "denning-buzen-l11",
  "publisher": "P. J. Denning and J. P. Buzen, The Operational Analysis of Queueing Network Models, Computing Surveys",
  "url": "https://denninginstitute.com/pjd/PUBS/csurv-opanal.pdf",
  "version": "1978",
  "summary": "The utilization law: busy share equals completion rate times service time, and cannot pass 1.",
  "scope": "K1134"
}
```

Says U = XS (completions per second times service seconds is the busy share) and a device's share cannot pass 1. Does not carry: several servers pooled, adding over kinds of job, or the omissions. It speaks of completions; arrivals match them only in a steady state.

## K1135

```json
{
  "id": "K1135",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "No revocation check, renewals spread evenly, clock margin left out.",
  "statement": "A stolen self-contained token works until it expires, at most its whole lifetime. A shorter one means more renewals: about active users divided by the lifetime. Assumes no revocation check; leaves out clock margin.",
  "misconception": "Signing a user out kills a copy of the token that was already stolen.",
  "sourceId": "rfc6819-l11",
  "section": "3.2. Access Token; 5.1.5.3. Use Short Expiration Time",
  "dependsOn": [
    "K1110",
    "K1113",
    "K1118"
  ]
}
```

```json
{
  "id": "rfc6819-l11",
  "publisher": "IETF, RFC 6819",
  "url": "https://www.rfc-editor.org/rfc/rfc6819.html",
  "version": "January 2013",
  "summary": "Short token lifetimes limit the damage of a leak and need more refreshes.",
  "scope": "K1135"
}
```

Says a short lifetime reduces the impact of a leaked token, may need more refreshes, and lets access lapse at expiry without an active cancel. Does not carry: the active users / lifetime count. 'Works until it expires' for self-contained tokens rests on K1110 (RFC 7009).

## K1233

```json
{
  "id": "K1233",
  "kind": "model",
  "boundary": "simplified",
  "boundaryNote": "Long-run averages with steady arrivals; one place is held for the whole time of a request.",
  "statement": "Requests in progress average arrivals per second times the seconds each takes. In this game each holds a place on a server until it is answered, waiting included. Averages only: bursts need more places.",
  "misconception": "A request that is only waiting on another service takes up no room.",
  "sourceId": "aws-lambda-scaling",
  "section": "Calculating concurrency",
  "dependsOn": [
    "K1211",
    "K1227"
  ]
}
```

Says concurrency (requests in flight) is average requests per second times average duration in seconds; with K1227, each takes its own running copy. Does not carry: server 'places' outside Lambda or the word about waiting. Extend aws-lambda-scaling scope with K1233.
