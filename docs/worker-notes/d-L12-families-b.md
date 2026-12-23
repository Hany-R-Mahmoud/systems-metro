# L12 families, writer b (S05 to S08)

Done: `event-fanout` (8 cases), `cqrs-route` (8), `read-lag` (8), `replay-state` (9), `append-check` (9), `warm-or-cold` (8), `function-bill` (9).

- `node tests/d/check.mjs --family <name>` passes for all seven, views included, 0 failures.
- Level 1, seeds 0 to 99: `solve` equals the oracle for every family, 0 mismatches; `judge` accepts the answer; no dial starts on its answer.

## Small changes to the design

- `replay-state`: strip items read "4: undo event 2" ("undo 2" could mean 2 seats), and the fact reads "Free seats at start".
- `append-check`: added the fact "Each append adds" = "1 version".
- `warm-or-cold`: the exact-moment fact reads "A copy done at 4 s" = "is free at 4 s".
- `function-bill`: the ask ends "at these game prices".
- `read-lag`: the lead's fact "Below 0 seats" = "refused" is on every case. No case or seed changes the write store at the second of the read.
- Trap and boundary cases are named in their ids; notes do not give the answer.

No station step needs `first`: the first case of each family is a plain one.
