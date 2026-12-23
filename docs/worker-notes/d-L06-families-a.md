# Line 6, families a

Done: `scale-plans` (8 cases), `commit-path` (8), `commit-order` (9), `stale-read` (8), `own-write-route` (8), `shard-place` (8). Each passes `check.mjs --family`; the only failure printed is the known `systems-metro-model` source one. Level 1: seeds 0 to 99 per family agree with the oracle and repeat (`.logs/keys-L06a.mjs`).

## Changes to the design

- `scale-plans`: labels read "Grow to 4 × 200" and "Swap to 1 × 800" ("now 4" clashed with the "Now" fact). No failure to survive reads "no failed machine" ("a short outage is fine" clashed with "no stop allowed"). A fact says a swap stops the service and growing does not. A session case always has no failure to survive, or nothing could work.
- `commit-order`: the fact "Leader save" says it then sends. Level 1 draws only `async` and `on`: under `remote_apply` the read is always new.
- `commit-path`: no `followers` field in the case; the three are fixed in the diagram.
- `own-write-route`: the fact "A copy at N: has writes 1 to N" states the K611 simplification.
- `stale-read`: the writes fact says the leader shows a write at once.
- `shard-place`: a fact says `h` is the key's hash and uses the same bounds. `K616` is listed when three or more keys are on the top range shard.
