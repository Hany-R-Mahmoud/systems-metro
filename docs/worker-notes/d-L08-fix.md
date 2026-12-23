# L08 review fixes

All findings in `docs/reviews/facts-L08.md` and all 11 flags in `docs/reviews/originality-L08.md` are applied. None rejected.

Where the text differs from a review's suggestion:

- K812: the originality wording "A voter says no only to..." reads as if logs were the only reason to refuse (K811 is another), so it starts "Judging logs,".
- L08-S05 card point 3: merges both reviews; it keeps "just before them, by slot and term".
- L08-S07 diagram: redrawn as parts (workers, lock service, lease timer, file server), not relabelled.
- Process names are three river gauges: Dam, Mill, Pier (same alphabetical order as P, Q, R).
- `saga-walk` is an art loan: Gallery, Insurer, Courier, Guard, Catalog.
- K830 is new, with source `dotnet-commit-phases`; K820 now cites `etcd-api`. Both sources are the ones the fact review opened.

`vector-order-05` by hand: P1 (0,0,1 and 0,0,2) and P5 (1,0,0 and 2,0,0) differ in one place where A is smaller, so both are `a-first`.
