# rush-signin, station L11-S10

Built: family (`family.json`, `cases.json` with 8 cases, `expected.json` from the oracle, `solve.js`) and `content/lines/L11/L11-S10.json`.

## First sentences of the rules, read against the scenarios

| Rule | First sentence | True here | Why |
|---|---|---|---|
| K1134 (draft, decides the first case) | Work per second is how often a job arrives times how long it takes; servers must have at least that much work time each second. | Yes | Two jobs, sign-ins and renewals, are each counted this way and added. |
| K1107 | Repeating the hash computation many times multiplies the work of every guess by about that count, for the thief and for each login. | Yes | Sign-in hash time grows in a straight line with the rounds. |
| K1135 (draft) | A stolen self-contained token works until it expires, at most its whole lifetime. | Yes, in this model | The tokens are self-contained and no scenario has a list of cancelled tokens. The model leaves out the short clock margin that L11 (token checks) says an API may add. |
| K1319 | A scenario passes only if every target it sets holds. | Yes | Server work is a check; the other four are targets. |

## Cases

- Staff tool (budget 250): passing builds are 4 servers, 600 or 700 thousand rounds, 5 to 15 minutes.
- Public app (budget 315): passing builds are 8 or 9 servers, 300 or 400 thousand rounds, 25 or 30 minutes.
- No control value passes both. Every check fails alone in one case.
- The first case's budget has 10 spare, which the level 1 check requires.

## Notes for the lead

- K1134 and K1135 are not in `content/knowledge/` yet, so `check_stations.py` reports an unknown rule for L11-S10.
- Round targets are an example team's own policy. No text calls a number safe.
- `{actual}` or `{limit}` in the work check can be a 12-place decimal when the lifetime does not divide evenly (same number format as other families).
