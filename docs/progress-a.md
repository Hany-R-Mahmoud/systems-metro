# Systems Metro, lead A (Shell) progress

## Tasks
- [x] A0 clarify files, frozen, spec-check lint
- [x] A0 early scaffold (`ga init --adopt`), skeleton, colour tokens
- [x] A0 plan, red-team
- [x] OWNER GATE concept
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
- 2026-12-23: concept, round 3: 13 of 16. The total passes; the rubric's extra rule (criterion 3, real decisions, must be 2) doesn't: it is 1. Three rounds are the limit, so it goes to the owner as it is. The lead then fixed two details the scorer named: a single read of A is accepted, and a wrong sentence about journeys is gone.
- 2026-12-23: OWNER GATE concept passed. The owner's words, in this session, answering "Do you approve the concept, with the title Systems Metro and the extra make-it-happen steps?": "Approve all". Recorded in `requirements.json` (R23, R24) and `design/concept.md`.

## Rounds
- a-save 1, a-redteam 1, a-concept 3, a-score 3, a-build 1, a-map 1, a-card 1, a-screens 1, a-pwa 1, a-tidy 1.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- 2026-12-23: the central hook failed closed once ("timeout" out of range, received 2333.179931640625). Retried once, passed. A bug for the owner: a timeout value isn't rounded to a whole number.

## Needs from the dispatcher
1 to 3 (`accepts` for build families, `first` on a step, generated content): accepted in contract amendment 3. Two builds from the same input are byte-equal.

The concept gate passed ("Approve all"), so these are now asked for:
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
- Running: a-core (own worktree).
- After a-core: run `node systems-metro/tools/build.mjs` without committing `game/content/` or `game/sw.js` (delete them again before merging `main`), then prepare the style gate.
- At the style gate ask the owner about downloading the regular weight of Atkinson Hyperlegible Next (OFL); only weight 600 is on disk.
