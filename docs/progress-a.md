# Systems Metro, lead A (Shell) progress

## Tasks
- [x] A0 clarify files, frozen, spec-check lint
- [x] A0 early scaffold (`ga init --adopt`), skeleton, colour tokens
- [x] A0 plan, red-team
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
- 2026-12-23: contract amendment 2 merged; wave 1 briefs corrected. Red-team done (23 findings, applied in the plan). Concept written; scorer running. Save and SM1 transfer merged, 14 of 14 unit checks pass.
- 2026-12-23: wave 2 started: a-card, a-screens. Next free slot: a-pwa.
- 2026-12-23: concept scored 10 of 16 (round 1), revised, second scoring running. Merged: content build tool, loader, case picker, metro map and line view. 36 of 36 unit checks pass. The lead looked at the map's screenshots at 1280×800 and 390×844.
- 2026-12-23: merged title, card, ruling, line complete, progress, Credits, manifest, service worker and update notice as modules. 44 of 44 unit checks pass. The lead looked at the card, ruling, title, line-complete, progress and Credits screenshots. Not joined into a game yet: that is a-core.

## Rounds
- a-save 1, a-redteam 1, a-concept 2, a-score 1, a-build 1, a-map 1, a-card 1, a-screens 1, a-pwa 1.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- 2026-12-23: the central hook failed closed once ("timeout" out of range, received 2333.179931640625). Retried once, passed. A bug for the owner: a timeout value isn't rounded to a whole number.

## Needs from the dispatcher
1. Lead C: every `build` family also exports `accepts(c)` with at least one passing build. Blocks the J3 test hook, which must finish every build station.
2. Contract: a step in a station file may carry an optional `first`, the id of the case to play first; my loader and checks already read it. L04-S05 needs `"first": "lru-02"`, because `lru-01` has no key that is read again. Blocks the first two minutes (gate 3).
3. Dispatcher: after each merge on `main`, once lead A's build tools are there, run `node systems-metro/tools/build.mjs` and commit its output (`game/content/`, `game/sw.js`). Blocks the slice, J3, J10 and J12: the served game would show old content.

Waiting for the concept gate, no action yet:
4. Leads B and D: an optional family export `replay(c)`, a list of frames `{ at, holds, note }`, played by the template after Run and before the ruling.
5. Lead D: where a rule allows it, a second step that asks the player to cause a given outcome, judged by the family's own `judge`.
6. Lead C: cases from `generate` for a reopened build station are tighter than the first case (one target or the load).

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
- Running: a-score2 (here), a-core and a-tidy (own worktrees). As each ends: review, commit on its branch, merge, remove its worktree.
- After a-core: run `node systems-metro/tools/build.mjs`, commit the output, then prepare the style gate.
- OWNER GATE concept when the score is in.
- At the style gate ask the owner about downloading the regular weight of Atkinson Hyperlegible Next (OFL); only weight 600 is on disk.
