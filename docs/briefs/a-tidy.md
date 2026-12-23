# Brief a-tidy

Goal: the Game-Anything files describe this game, not the sample puzzle it was scaffolded from.
Files you own: `systems-metro/ga.json`, `systems-metro/env-card.md`, `systems-metro/design/levels.json`, `systems-metro/design/wire-map-v1.md` (delete), `systems-metro/agents/` (delete), `systems-metro/game/assets/manifest.json`, `systems-metro/production/` if a check needs it. `requirements.json`, `design/knowledge.json`, `design/model.md` and `design/concept.md` are the lead's: don't edit them.
Read: `docs/plan-a.md`; `node_modules/game-anything/harness/kits/schemas/ga.schema.json`, `levels.schema.json` and the "Default suite declarations" part of `game-api.md` in the same folder; `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/agent-book-game/ga.json` for the shape of a filled file (shape only).
1. `ga.json`: keep `id`, `title`, `version`, `claims`, `knowledgeGoal`, `domain`, `platforms`, `orientation`, `i18n`, `look`, `entry`. Rewrite or remove everything left from the sample: `genre`, `minutes`, `art`, `ux` (`loss: "none"`, no meters, no turn limits), `life`, `world`, `notext`, `onboarding`, `firstlook` (English only, words the game really shows), `anim`, `perf`, `env`, `baselines`, `playtest`, `runCard`, `templateStyle`. Declare only what is true of this game.
2. `levels.json`: the beats of a session: card and first try, retry with a new case, a Build Under Load station.
3. `manifest.json`: only assets that still ship (the font in `game/fonts/`, its licence, the grey icons), each with its source.
Check with `npx ga spec-check systems-metro --lint` and `npx ga assets check systems-metro`. Don't run `ga verify`.
Done when: both pass and `rg -i "wire|lantern|plug|lamp|socket" systems-metro --glob '!game/content/**'` finds nothing left from the sample.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-tidy`, branch `a/tidy`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.

Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-tidy.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-tidy.md`.
