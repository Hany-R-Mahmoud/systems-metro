# L05 fix notes

## Applied
- Facts 1 to 6, the four smaller fixes and the optional K518 heading capital.
- All 23 originality flags.
- S02 card point 3 now says the page count is the game's (from the facts "Game simplifications" table).
- S02 and S08 goals are in `content/lines/L05/titles.json`.

## Where the text differs from a review's wording
- K526: one sentence pair merging the originality rewrite with the fact fix. Source is now `pg-wal-readme` (PostgreSQL transam README, "Write-Ahead Log Coding"), as the fact review opened it; `pg-wal-intro` had no other user and is gone. Not re-fetched (no web).
- K513: ends "Neither level shows other transactions' uncommitted work." S04 point 2 matches. `snapshot-read` needs no change: A never writes there.
- K528: now `simplified`; S08 has a sixth point stating it.
- "Trip booking" and "Two doctors" (now "Harbour berths") have new texts of our own. "Fraud rings" is "Account checks", "Invoice totals" is "Account balance".

## Rejected
- None.

## Checks
- `node tests/d/check.mjs --line L05`: all 11 families ok; 1 failure, the known `systems-metro-model` source in gold.json.
- Level 1, seeds 0 to 99, against the oracle: `wal-commit`, `acid-guard`, `anomaly-level`, `store-match` agree and meet their level conditions.
- `wal-commit` filter: no asynchronous seed shows the flush before the reply (2000 seeds per level); listed cases still hold.

## Left for the lead
- `systems-metro/game/content/index.json` is generated and still has the old S02 and S08 goals.
- `docs/worker-notes/d-L05-design.md` still names `pg-wal-intro`.
