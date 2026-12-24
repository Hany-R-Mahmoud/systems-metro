# Station L12-S09, family rush-calls

## First sentences of the rules a ruling shows

| Rule | First sentence | True here | Why |
|---|---|---|---|
| K1233 | Requests in progress average arrivals per second times the seconds each takes. | yes | `inProgress` is orders per second times reply seconds. |
| K1321 | Nodes needed equals the load on that kind of node divided by what one node can take, rounded up. | yes | Workers needed is queued calls per second over what one does, rounded up; 0 when nothing is queued. |
| K1211 | Calls made one after another and waited for add their times to the reply. | yes | The card says the five calls run in turn; each waited one adds `callMs`. |
| K1319 | A scenario passes only if every target it sets holds. | yes | `pass` needs all four checks. |

## Passing builds

- Slow calls (first four cases): 2 waited, 2 servers, 6 workers (cost 440 of 460).
- Quick calls (last four cases): 5 waited, 6 servers, 0 workers (cost 360 of 400).

## Over 200 seeds

`accepts` gives 91 different builds at level 0 and 96 at level 1. It returns the first passing build, searching from 1 waited call, so 1 is its most common value (83 and 76). No waited count passes in more than 83 of 200.
