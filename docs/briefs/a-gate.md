# Brief a-gate

Goal: the evidence for the owner's style gate, taken from the joined game. You change no game code; what looks wrong goes in your notes with the file and the likely cause.
Files you own: `systems-metro/production/evidence/` and `docs/worker-notes/a-gate.md`.
Read: `systems-metro/design/concept.md` sections 2 to 5, `docs/plan-a.md` section 4, `docs/worker-notes/a-pics.md`.

**Second round, on the merged `main`.** Before you start run `node systems-metro/tools/build.mjs`; put `game/content/`, `game/sw.js` and `game/art/index.json` back at the end. Take every still again, the old ones included. For `cause` use L04-S04's second step with the slider moved. Don't use a `place` station: its right-answer chips on a phone are a known fault. Then also:
- Open L04-S09 and L13-S01 at both sizes, change a part, Run a failing and a passing build, and read every number on the board, the meters and the ruling: whole or sensibly rounded, right unit, the same value in both places. Write what you read in your notes.

1. Serve the game with the committed content (no `?hook=1`) and take stills at exactly 1280x800 and 390x844, device scale 1, page fully drawn, pictures loaded: `title`, `howto`, `map`, `line-04`, `card` (L04-S05), `play` (L04-S05, an answer half filled in), `replay` (in the middle, after a wrong answer), `ruling-wrong`, `ruling-right`, `cause` (the second step named in `docs/worker-notes/a-cause.md`, half filled in), `rush-card` and `rush-play` (L13-S01), `line-end` (`?hook=1` is fine for this one), `progress`. PNG, `production/evidence/style/<name>-<width>.png`. These are kept evidence, not debug screenshots.
2. `production/evidence/target-set.json`: `[{ "path": "production/evidence/style/play-1280.png", "width": 1280, "height": 800, "locale": "en" }, { "path": "production/evidence/style/play-390.png", "width": 390, "height": 844, "locale": "en" }]`. One picture per size is all the tool takes. Don't run `ga checkpoint`; the lead does.
3. Open every still with Read and judge it as the owner would. List, worst first: cut or overlapping text, a control outside the screen, page scroll at 390x844 where Start, Run, Retry or Next is not visible, uneven spacing, a picture with a visible edge or a wrong crop, colours that aren't tokens, weak contrast, anything that looks unfinished. Name the still for each.
4. Write down the console errors of the whole run, if any.
Done when: all stills exist at the exact size and you have opened each one.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-gate`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-gate/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-gate.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-gate.md`.
