# Lead A, Shell

Read `docs/leads/COMMON.md` first. Your worktree: `.worktrees/a-shell`, branch `lead/a-shell`, progress file `docs/progress-a.md`.

## Specs
A0 to A3 in `main-prompt.md`. You also own the Game-Anything files (`ga.json`, `requirements.json`, `design/`) and the owner gates.

## Order
1. **Clarify files** from the package, with no questions: `systems-metro/ga.json`, `requirements.json`, `design/knowledge.json` (from `data/knowledge-rules.json`), the owner exceptions. Freeze and run `npx ga spec-check systems-metro --lint`.
2. **Scaffold early.** The owner already chose the world (metro map), the play and the working title, so the scaffold does not wait for the concept gate. Run `npx ga init systems-metro --adopt ...`, add the folder skeleton of the contract and `game/styles/` with the colour tokens of contract section 8, commit, and send `MERGE READY`. Leads B and C need this on `main`.
3. **Concept gate.** One concept, written with Game-Anything's game-design skill and scored by a reviewer worker: how the card sits in a station, how the map leads into play, the title. It is a confirmation, not a choice between worlds. `OWNER GATE: concept`.
4. **Style gate** with grey shapes where images are missing, at 1280×800 and 390×844. `OWNER GATE: style`.
5. **Greybox gate:** title, map, one line 4 station: card, the `lru-evict` challenge, ruling, retry. If lead B's templates are not on `main` yet, stub the play with a plain list you own and replace it when they merge. `OWNER GATE: greybox`.
6. A1, A2, A3 in waves. Write the transfer-code samples and keys in `/content/transfer-code.json` before the transfer engine.

## Reuse
Engine code of the owner's previous game: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/agent-book-game/game/src/` (`save.js`, `seq/`, `ga-adapter.js`, `i18n.js`, service worker and manifest beside it), and its `AGENTS.md` for what is reusable. A worker reads it and ports what fits. Take code only: no book text, no figures, no art, no names from that game.

## Interfaces you call
- Templates: `mount(el, { family, view, case, onSubmit })` from `game/src/play/<template>/` (lead B; `build` from lead C).
- Families: `solve(c)` and `generate(seed)` from `/content/families/<family>/solve.js` (lead D).
- You compare the answer with `solve(c)` under contract section 3.4 and show the ruling.

## Gates
You stop at each gate as `references/game-mode.md` says and wait for the owner's words, which the dispatcher forwards. The other leads keep working.
