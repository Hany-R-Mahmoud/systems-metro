# Worker notes: a-concept

Done: `systems-metro/design/concept.md` (all eight points, empty `## Scores`). No JavaScript changed, so no `node` checks.

## For the lead

1. `lru-evict` uses the `mark` template (`data/README.md`), which returns a list of ids. The gold ask and key also hold the eviction order, with repeats (`lru-06`: A, B, C, D, A). The concept has the player tap the keys that stay, next to leave first: `family.target(c)` = `leastToMostRecent`, and `mark` must keep and number the tap order (lead B, lead D).
2. The concept's big moment is a request-by-request replay after Run. The contract has no hook for it: `outcome` carries rules, solution and notes only. Someone must own it (lead A ruling panel with lead B board).
3. `pickCase` attempt 0 may give `lru-01` (A, B, C), which has no re-read, so the misconception cannot show. The concept assumes a first case like `lru-02`.
4. Card on phone: 6 points of 160 characters plus a diagram cannot fit 390x844. The concept splits points in two halves with a "More" button (a new string, not in Appendix B). The other fix is a tighter length limit for lead D.
5. Card to board handover (points fold, cache opens into slots) is a small animation for `card.js`; the card diagram and the board case are separate data.

## Skipped from the game-design skill

- Hook list (22 hooks) and alternative concepts: world and kinds of play are already chosen.
- Teardown reference: it would name another game.
- Rubric scores: left to the scoring worker.
