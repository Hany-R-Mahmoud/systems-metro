# Systems Metro, lead A (Shell) progress

## Tasks
- [x] A0 clarify files, frozen, spec-check lint
- [x] A0 early scaffold (`ga init --adopt`), skeleton, colour tokens
- [ ] A0 plan, red-team
- [ ] OWNER GATE concept
- [ ] OWNER GATE style
- [ ] OWNER GATE greybox
- [ ] A1 metro map, station states, line complete
- [ ] A2 station card, station flow, rulings, retry
- [ ] A3 save, transfer code, manifest, service worker, update notice, Credits

## Phase notes
- 2026-12-23: read the brief, spec, contract and amendment 1.
- 2026-12-23: clarify files written and frozen; `npx ga spec-check systems-metro --lint` passes. Scaffold adopted (`logic-puzzle`, `flat-vector`), skeleton and `game/styles/tokens.css` committed at 4742429.
- 2026-12-23: plan in `docs/plan-a.md`; wave 1 started (red-team, concept, save, build, map).

## Rounds

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 19 owner images missing | `assets/` absent | The owner generates them from `visual-assets-prompt.md` |

## Prompt findings
1. `data/knowledge-rules.json` uses rule kinds `procedure`, `formula` and `model`; the Game-Anything schema allows only `skill` and `fact`. `design/knowledge.json` uses `skill`.
2. The model source has a relative `url`; the schema wants `https` or `file`. `requirements.json` points at `design/model.md`, a copy of contract section 6.
3. Contract section 4 says a template returns one list or map; the gold keys hold several fields (for example `lru-evict`: hits, misses, evicted, leastToMostRecent). An amendment is asked for: `target(c)` and `judge(c, answer)` in `solve.js`.
4. `generate(seed)` can't be told which `tag` a step asks for. Same amendment: an optional second argument.

## Next
- Wave 1 workers run in `.worktrees/a-shell-{concept,save,build,map}` (branches `a/*`); red-team writes `docs/red-team-a.md` here. As each ends: review, commit on its branch, merge.
- Then: apply the red-team, score the concept, OWNER GATE concept.
