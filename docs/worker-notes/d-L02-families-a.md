# L02 families, set a

Done: api-method-pick (9 cases), status-class (8), repeat-effect (9), page-next (10), client-break (9), grpc-shape (8).
`node tests/d/check.mjs --family <family>` passes for each (200 seeds, 0 failures). The first case of each file is a plain one, so no step needs `first`.

Small changes against the design note:
- api-method-pick: a situation's number can differ from line to line.
- repeat-effect: the start fact reads "4, numbered from 1"; DELETE only names a note that was there at the start.
- page-next: fact labels are "Then added on top" and "Then deleted", to show they happen between the two requests.
- client-break: a client fact reads "also sends note; reads id, total". A newly required field lists K215 and K217.
- grpc-shape: one more unary pool text, "One huge file in one message, one receipt back", for the boundary.
