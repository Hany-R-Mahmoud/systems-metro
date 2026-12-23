# Brief a-looks

Goal: seven stations whose words changed are seen on a phone for the first time, in the real game. A look, not a fix: you change nothing but your notes.
Files you own: `docs/worker-notes/a-looks.md`.
Read: `docs/worker-notes/c-cause-play.md` (the form of its tables, and its heading for lines 9 and 10), `docs/worker-notes/a-clean.md` (how to repeat cases and print answers). `systems-metro/data` and `content/` give the rule behind each ruling.

Run `node systems-metro/tools/build.mjs` once and serve the game. Two sizes: 390x844 and 360x640 (the small one is the hard case). `?seed=1` and a prepared save are fine; answer with the template's own controls, not with the hook. A right and a wrong answer in every step, the wrong one being what a player with the usual wrong belief would give.
1. L09-S03 and L09-S04, every step: six facts stand above the controls. Are the facts, every control and Run reachable, is anything cut or covered, and does a line or shade show whenever something is below? Try it by touch scroll and by keyboard.
2. The rulings of L09-S03, L09-S04, L09-S07 (now cites rule K928), L10-S03, L10-S05, L10-S07 and L06-S06, both steps where there are two: are the outcome sentences and the rule whole and readable, on the screen or with a visible sign that there is more, and does the source open? Then check each number and claim against the case and the answer you gave: work it out yourself from the facts on the board, don't take it from `judge`. Write down the case id, your answer, the sentence and your own result.
Leave L03-S03, L02-S04, L07-S05 and L08-S06 alone: their new version isn't here yet.
In your notes: first one line, "blocks play: yes or no, where". Then three tables, worst first: lead D (wording, truth), lead B (template), lead A (shell). Columns: station and step, size, what you saw, case, weight (blocks, confusing, small). Then the list of what was right.
Put `game/content/`, `game/sw.js` and `game/art/index.json` back with `git checkout --` at the end.
Working fast: one browser session per size, independent commands in the same message, wait for a condition and not a fixed time.
Done when: every step above was answered wrong and right at both sizes and each ruling's claims were worked out by hand once.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 390×844 and 360×640 with `agent-browser` (session `a-looks`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-looks/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-looks.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-looks.md`.
