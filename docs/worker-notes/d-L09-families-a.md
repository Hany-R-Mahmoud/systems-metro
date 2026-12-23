# L09 families, set a

Done: `fail-sight` (8 cases), `timeout-cut` (9), `backoff-times` (9), `retry-call` (8), `breaker-state` (9). Cause steps are left for later.

## Changes to the design (small)

- `fail-sight`: the tile "Port closed" is "Refused: port shut", so a new player needs no knowledge of ports.
- `timeout-cut`: a third fact says the tiles show server work time; the network fact says "a call".
- `retry-call`: a fact "#2: 2 tries made" explains the number on each tile.
- `breaker-state`: facts "Starts: closed, count 0" and "Each call: ends at once"; "Closes after" reads "{n} good in a row".
- `breaker-state` level 1: the limit is always 2, because a reset that matters and a failed trial do not leave room in 6 calls for a richer case with limit 3.

## Level 1, seeds 0 to 99

100 different cases per family; each has what the design's "Level 1" line asks.
