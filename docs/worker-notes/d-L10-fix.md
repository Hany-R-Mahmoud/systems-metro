# L10 review fixes

Applied: all fact findings and all 13 originality flags. None rejected.

Choices made while applying them:

1. A rule has one source. The autoscaler clamp moved out of K1023 into a new rule, K1029, sourced to the HPA walkthrough. `scale-count` and the S07 card name it.
2. K1018 and K1024 name two headings of one page in `section`, separated by `;`.
3. The URLs and headings of the new sources are taken from the facts review. This worker had no web access by brief and did not reopen them.
4. S07 card: the K10 point is gone (no S07 board needs it). K10 itself is unchanged.
5. `percentile-read` lost its board fact; the S02 card now gives the place rule for any percentile.
6. `slow-span-03` has new times, so the longest child is no longer the answer.
7. K1027 is now `simplified` (decimal units are the game's choice).

Checks: `tests/d/check.mjs --line L10` 0 failures (seeds at levels 0 and 1). `tests/b/check-view.mjs` ok on the 9 touched families and the S04 station file. Boards were not viewed in a browser.
