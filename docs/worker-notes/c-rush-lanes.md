# rush-lanes, station L01-S10

## First sentence of each rule a ruling shows

Scenario: new visitors, HTTPS with TLS 1.3, HTTP/1.1, edge servers that hold the connections. K133 is read from the draft in `docs/briefs/c-sources-six.md`.

| Rule | First sentence | True here |
|---|---|---|
| K133 | Over a new HTTPS connection, one round trip opens TCP, one TLS 1.3 and one brings the page. | Yes. The visitors are new, so nothing is reused or resumed, and the card names TLS 1.3 over TCP. Sending time is left out, as the card says. |
| K1312 | Things that must be held (connections, stored messages, an index) need nodes equal to the amount held divided by what one node holds, rounded up. | Yes, for open connections. The request rate can ask for more servers than this; the fleet must meet both. |
| K1321 | Nodes needed equals the load on that kind of node divided by what one node can take, rounded up. | Yes. The load is page views times (files + 1), split evenly over the edge servers. |
| K1319 | A scenario passes only if every target it sets holds. | Yes. Cost is edge servers times their unit cost; connections per visitor cost nothing. |

## Cases

- Near (350 ms, budget 350): passing builds are 3 servers with 6 or 7 connections.
- Far (700 ms, budget 650): passing builds are 6 servers with 3 or 4 connections.
- First case `lanes-near-two` (3 servers, 2 connections) fails only `page`: 750 ms against 350.

## Open

- `check_stations.py` reports "unknown rule" for this station until K133 is merged.
