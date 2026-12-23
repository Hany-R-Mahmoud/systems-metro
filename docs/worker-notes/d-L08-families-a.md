# Line 8 families, set a

Done, 8 cases each: `skew-order`, `clock-interval`, `lamport-stamp`, `lamport-order`, `vector-stamp`, `vector-order`, `election-order`.

Each passes `node tests/d/check.mjs --family <family>` apart from the known `systems-metro-model` source failure. Seeds 0 to 99 at level 1 match the oracle and meet the design's level 1 condition (script `.logs/run.mjs <family>`, gitignored). `replay` frames are left out.

## Changes to the design

- `election-order`: the winner's log must also be newer than every losing candidate's, not only the losers newer than each other; otherwise the winner would have voted for a loser and restarted its timer. Two facts state the simplifications: messages arrive at once, each timer runs out only once.
- `election-order`, `lamport-order`: the design's example is case 02; case 01 is a plainer one.
- `lamport-stamp`: a fact says counting is in steps of 1 (K804).
- `skew-order`, `clock-interval`: facts say where log stamps come from and what ± means.

## Open

- `vector-stamp` level 1 (the relay) has no case in `cases.json`, so `check.mjs` does not bind its view; the level 1 script did, on 100 seeds.
