# Line 9, one fix round

Applied: every fact finding (problems 1 to 8 and the S06 diagram link) and all 18 originality flags. None rejected. Where both reviews touch a sentence, the fact wins (K910 and S03 point 5, K921).

Changes beyond the reviews' wording:

- `failover-order` ask: "Order the steps still needed to get writes back safely and soon, and to have a spare again." The review's wording stops at writes, so a player could rightly leave "Build new standby" out.
- Source id: the L09 entry for the availability page is now `aws-wa-hard-dependencies` (K923). Its new summary (flag 18) no longer matched `aws-wa-availability` in `gold.json`, which stays unchanged, and the check tool requires one id to be identical across files.
- K919 says "main group", the name on the card and board.
- S02 point 1 (flag 3) says "goes past that time", so it agrees with point 2 on a reply exactly at the limit.

Order rules of `failover-order`, all on the S06 card: detect before cut off, cut off before promote, promote before sending writes, sending writes before the new standby. `.logs/failover-order-unique.mjs` checks every committed case and 200 seeds per level: 409 boards, 0 failures.

Checks: `node tests/d/check.mjs --line L09` 0 failures (seeds at levels 0 and 1). `check-view.mjs` passes on `breaker-state`, `failover-order`, `L09-S05.json`, `L09-S06.json`.

Not checked: the two redrawn or extended diagrams were not looked at on screen. Sources were not re-opened (no web); new headings and the new URL are as the fact review gives them.
