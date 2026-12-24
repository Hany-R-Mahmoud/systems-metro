# c-look-six notes

Look at the six new Build Under Load stations. Stopped early by the coordinator. No fixes made.

Build at start, last line: `sw.js: 836 files, 140 saved later, version 50aac97e38a706c9`. Generated files put back at the end.

## Board check (`build-template.check.mjs`, six families)
| Width | Case screens | Faults |
|---|---|---|
| 328 | 60 | 0 |
| 358 | 60 | 0 |
| 390 (two heights) | 120 | 0 |
| 1280 | 60 | 0 |

## Real game, 390x844 only, `?hook=1&seed=1`
Each station opened from the map. No console errors.

First ruling on the first case, first sentence (all true against the scenario numbers):

| Station | First sentence | Rule text shown begins |
|---|---|---|
| L01-S10 | The page and its files take 750 ms to arrive, and the target is 350 ms. | On a new HTTPS connection, TCP takes one round trip... |
| L02-S10 | News can wait 40 s for the next poll, and the target is 30 s. | A client that polls hears news at its next poll... |
| L08-S10 | Messages the leader must send each second: 800. One node can send 500. | The leader sends each batch to every follower... |
| L10-S09 | Rare slow traces kept a day: 20. The goal is at least 30. | Sampling at one fixed random rate... |
| L11-S10 | Servers fall behind: they have 12000 ms of work time each second and 13000 ms of work arrives. | Work per second is jobs arriving each second... |
| L12-S09 | Orders in progress average 93, and the order servers have places for only 50. | Requests in progress average arrivals per second... |

- Card: the first three points show before "More"; the rule that decides the first case is among them on all six.
- Budget line seen on L01, L08, L10, L11: "Too expensive: this build costs N and the budget is M." Numbers match the readout.
- No passing ruling was reached on any station: Retry loads a different case, so the planned passing builds (made for the first case) did not fit.

## Faults and findings (390x844)
1. After a ruling, the ruling sheet covers readout rows: Cost on L01, L02, L08, L10, L11; also the failed row "Rare slow traces kept" on L10 and "Page time" on a later L01 case. Cost cover was already listed in `c-play.md`.
2. Setting parts are named as copies: "Visitors, 2 copies" (connections per visitor), "Poll interval, 40 copies", "Write batch, 10 copies", "Sampler, 10 copies", "Password hash, 600 copies", "Token lifetime, 15 copies", "Waited calls, 2 copies". The diagram shows "Visitors ×2" for two connections each.
3. Some readouts show capacity under a load name: "Open connections 60000 (at least 16000 connections)", "Queued calls Met 200 (at least 0 calls/s)".
4. Minor: "(at most 350 cost)"; no thousands separators (61500, 90000); "46.25 requests".
5. Rulings need scrolling on the phone (48 to 307 px hidden).

## Seen how
- By eye: L01-S10 card, first build, first ruling. Run whole, "Simplified model" shown, opening picture shown and not cut.
- The other five: page text and element positions only. Run and all rows whole before Run; `rush-hour.webp` loaded on every card.

## Not checked
- The real game at 1280x800 (all six).
- Any passing ruling.
- A budget failure on L02-S10 and L12-S09.
- What "More" shows, Sources, and screenshots of five stations.
