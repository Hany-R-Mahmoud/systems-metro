# Cause steps, sample of four: does the ruling now say why?

Played 2026-12-23 in the real game, `?seed=1&hook=1`, phone 390x844, the tempting belief's answer only. All four were ruled "Not this time", which `judge` agrees with. Every outcome sentence below was compared with `judge`; numbers match.

| Station | Case | Answer | Outcome sentences (exact) | Whole on screen | True for this answer | Words and units of the task | Reason plain |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L02-S08 | `bucket-gate-cause-02` | size 4, refill 4 | "Bursts: 8 of 8 get through." "Flood: 16 get through, at most 10 allowed." | yes | yes | yes (the chip says "may pass", the sentence "allowed") | yes: the flood lets 16 through, the limit is 10 |
| L03-S03 | `least-conn-cause-07` | close 1 on C | "1 connection closed, at most 3 allowed." "Next request: Server A has 2 open, Server C has 3." | yes | yes | yes | yes: A still has fewer open than C (it does not say outright that A gets the request) |
| L06-S06 | `quorum-cause-02` | R 3, W 2 | "A read can miss a write." "Waiting: 104 ms in all, 160 ms allowed." | yes | yes | yes | partly: it names the failed condition, not why (R + W is 5, not more than the 5 copies). The R + W > N rule is further down the small scroll box |
| L07-S05 | `offset-resume-cause-06` | save before work: 2, 5 | "A crash during record 2 skips it." "Worst crash reruns 2 done records, at most 2 allowed." | yes | yes (record 5 would be skipped too; only the first is named) | yes | yes: record 2, saved before its work, is skipped, and the task says skip nothing |

## Blocks play

Nothing. No page errors.

## Not checked

- Right answers, desktop, replays, full review.
- First steps were skipped with `__sm.jump`; sliders were set by script and cards placed by scripted clicks.
