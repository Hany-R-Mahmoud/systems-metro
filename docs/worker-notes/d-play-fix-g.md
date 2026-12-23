# Play fix G: a cause replay never contradicts its verdict

## quorum-size-cause
- Old last frame: `up` ticked for any answer not over the fewest nodes, so too few nodes got a tick while `judge` said `fewest: false`.
- Now: `a` = a leader after the loss, `b` = one leader per term, `up` = the fewest nodes; each follows `judge`, with a badge saying which way.
- When no vote count can work with that many nodes, the judge notes, one extra frame and the last note say so.

## Test (`tests/d/check.mjs`)
- Every `-cause` family with `replay`: every answer on written cases; accepted, tempting and extreme ones on seeds, both levels.
- `MARK_GOALS` ties each mark to a field of `judge`; only quorum-size-cause is listed. The general mark rule alone did not catch the old quorum fault.
- `--family` can be repeated.
- Caught: the old quorum file (mark `up`), and `.logs/quorum-solve-broken.js` (`.logs/quorum-broken.log`).

## Also fixed (last note was the same for a right and a wrong answer)
timeout-cut, evict-compare, alert-timer, ttl-fresh, error-budget, stampede-guard (all `-cause`).

## Words
K817, K818, the L08 source summary, the L08-S06 card and quorum-size say "nodes".

## Open
- page-next-cause (another worker's): page-next-cause-03, answer `["new1"]`, a wrong answer ends on the note of a right one (old copy in this worktree).
- `content/knowledge/L06.json` still has a rule with "members"; not touched.
- `systems-metro/game/content` copies not rebuilt. Full `check.mjs` not run.
