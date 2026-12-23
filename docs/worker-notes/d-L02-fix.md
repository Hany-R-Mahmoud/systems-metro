# Line L02, review fixes

## Applied

- Fact review: every finding, the optional ones and the four family text items included.
- Originality review: all 25 flags.
- K217 split in two, one source each: K217 (type change, AIP-180 "Changing the type of fields") and new K232 (field now required, AIP-203 "Backwards compatibility"). Both sources and sections are as named in the fact review. Card L02-S05, client-break (family, solve, oracle, cases, keys) and K218 `dependsOn` follow. Only rule ids changed in the keys, not answers.

## Where the wording differs from the review's

- Status outcome: "Go get it at /r/9", not "Go to /r/9 to get it" (20 characters; a sort item holds 18).
- K205: "class", not "family", to match the rest of the rule and the card.
- K211: the second sentence keeps "needs to know"; "a good reason to believe" was weaker than the source.
- K231 and card L02-S09 point 5: "handled" ids, not "finished" ones. The webhook case stores the id when the job is queued, before it is finished.
- K219: "programs elsewhere", to keep "remotely".
- L02-S09 point 5: "more than once", not "twice".

## Level 1

All 11 families take `generate(seed, tag, level)` and have `levels` in `family.json`. `.logs/level1.mjs` checks seeds 0 to 99: same case twice, level 0 as before, oracle agrees, view judge accepts the answer, the line in `levels` holds. All pass. webhook-retry has only 18 distinct level 1 cases over those seeds; the rest have 65 or more.

## Checks

`node tests/d/check.mjs --line L02`: 0 failures.
