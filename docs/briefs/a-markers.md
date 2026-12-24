# Brief a-markers

Decision, 2026-12-24: the limits are accepted, no motion is added, nothing is faked.

Goal: Game-Anything's checks can find what the game already shows: its title, goal, first button, board and moving parts. The player sees no difference.
Files you own: `systems-metro/ga.json`, `systems-metro/design/knowledge.json`, `systems-metro/game/index.html`, `systems-metro/game/i18n/en.json`, `systems-metro/game/src/main.js`, `systems-metro/game/src/ga-adapter.js`, `systems-metro/game/src/ui/` , `systems-metro/game/src/card/card.js`, `docs/worker-notes/a-markers.md`, `docs/verify-limits.md`. Leave `game/src/game.js` and `game/src/seq/pick.js` alone: lead D is changing them. If a marker belongs in `src/play/`, `src/board/` or `content/`, write it in the notes for that lead; don't edit there.
Read: `docs/worker-notes/a-verifyprep.md` first, then only the lines of the checks it names.

Do, in this order:
1. The opening: `data-ga-goal`, `data-ga-prompt`, `data-ga-confirmed` on the goal line, the first button and the response the game really shows; `title` and `subtitle` in `en.json` with `data-ga-copy`, using words already on the screen. `ga.json` `firstlook` must say what the screen says.
2. `data-ga-world` on the real map and the real board screen.
3. `anim.cases` and `window.__GA_LIFE__`, only for motion that exists today, reading real positions. If there is none that fits, write that down as a limit; add no motion.
4. `boundaryNote` for K6 and K8 to K12 in `knowledge.json`: one true plain sentence each on what the game leaves out, taken from the matching rule text in `systems-metro/game/content/` or `design/model.md`. No new claim, no web search.
5. `docs/verify-limits.md`: one table of the suites that can't pass honestly, why, and the code line: `outcome`, `difficulty`, `coreLoop`, `groundTruth`, `render`, the `wait` action in `input`, and whatever 3 leaves. `phase()` may return only ids of `levels.json` where that is true of the screen.
Never: a value, control, motion or loss that exists only to please the tool; a change to `claims`; a visible change.
Done when: every marker is on an element that exists and does that job, a table of marker, file and line in the notes, `ga.json`, `knowledge.json` and `en.json` parse, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes, and one look at the opening, map, a card and a board at 390x844 and 1280x800 shows nothing moved.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report.
Rules: no git commands that change anything; no sub-agents; no test suites, journeys or production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at the size in question with `agent-browser` (session `a-markers`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-markers/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-markers.md`, and report.
Report in 12 lines or fewer: first line "markers: done" or "not done", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-markers.md`.
