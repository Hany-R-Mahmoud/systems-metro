# L07 review fixes

Applied: all of `facts-L07.md` (2 part-unsupported rules, 4 board problems, 2 card points) and all 25 flags of `originality-L07.md`. Nothing rejected.

- K703 split: K703 (limit, drops the oldest by default) and new K726 (can be set to turn the new one away). `queue-outage` cites K726 on refuse-new overflows.
- K715 split: K715 (restart point, "Manual Offset Control") and new K727 (each group keeps its own, Kafka design "Consumer Position"). `offset-resume` cites both.
- K724 and card S08 now say a refused row is read and sent again on a later pass.
- `outbox-reach`: every trace starts at the Shopper, stated in the ask; every order has at least one move.
- Source headings for K703, K715 and K727 are the ones the fact review opened; no page was reopened here (no web).
