# Line 6 families, set b

Done: `shard-reach`, `ring-place`, `quorum-pick`, `partition-answer`, `else-cost`, `read-allowed`. 9 cases each. Level 1, seeds 0 to 99, matches the oracle for all six (`.logs/level1.mjs`).

## Design changes

1. `partition-answer`: without a majority the "New write" fact says "tried after the split", not "none could be saved", which gave the answer away. With a write it says "reached all of side A". Reads are on different copies, so at most one per copy.
2. `ring-place`: the case field is `changes` (a list of one or two) instead of `change`.
3. `else-cost`: the board now says the leader saves first, then asks all followers at once, and that round trips include the follower's save.
4. `quorum-pick`: the "Copies" fact says all copies are asked at once.
5. `shard-reach`: under hashing the shard facts read "hashes 0 to 33".
6. `read-allowed`: a fact says what a read may reflect; writes are numbered on the strip. The two reader cases carry a result only eventual allows, as the design asks of every case.

## Checks

The check tool passes for all six. The only other failure is the known `systems-metro-model` source mismatch. Views were not looked at on a screen.
