# Brief a-looks2

Goal: the replays and last notes that changed are seen on a phone for the first time, in the real game. A look, not a fix: you change nothing but your notes.
Files you own: `docs/worker-notes/a-looks.md`.
Read: `docs/worker-notes/c-cause-play.md` (the form of its tables, and its heading for lines 9 and 10), `docs/worker-notes/a-clean.md` (how to repeat cases and print answers). `systems-metro/data` and `content/` give the rule behind each ruling.

Run `node systems-metro/tools/build.mjs` once and serve the game. Two sizes: 390x844 and 360x640 (the small one is the hard case). `?seed=1` and a prepared save are fine; answer with the template's own controls, not with the hook. A right and a wrong answer in every step, the wrong one being what a player with the usual wrong belief would give.
Second round, on `main` f7d2c64. Lead D fixed replays that contradicted their verdicts; nobody has seen the new ones. Let every replay play to its end once, and once with Step.
1. L08-S06 (too few nodes no longer ticks "Still up"; the word is "nodes" everywhere), L08-S03 (the third event waits for both comparisons), L09-S05 (pools over the total get no mark, the last line gives the reason). For every mark in the replay (tick, cross, badge, "Still up"): does it agree with the caption of the same moment, with the ruling, and with what you work out by hand?
2. These cause steps: L04-S04 ttl-fresh-cause, L04-S06 evict-compare-cause, L04-S08 stampede-guard-cause, L09-S02 timeout-cut-cause, L10-S03 error-budget-cause, L10-S05 alert-timer-cause. After a wrong answer the replay's last note names the goal that failed. Is it the goal your answer really failed? If two failed, what does it say? Does it agree with the ruling?
3. L03-S03 (caption and badge count at the same moment), L02-S04 (says where the row ended up), L07-S05 (shows why the pay message is safe): is each now clear and true?
A mark that still contradicts its ruling holds up the owner's next gate: put it in the first line of your notes and of your report.
In your notes add a heading "Second look" under the first round, never over it: first one line, "blocks play: yes or no, where". Then three tables, worst first: lead D (wording, truth), lead B (template), lead A (shell). Columns: station and step, size, what you saw, case, weight (blocks, confusing, small). Then the list of what was right.
Put `game/content/`, `game/sw.js` and `game/art/index.json` back with `git checkout --` at the end.
Working fast: one browser session per size, independent commands in the same message, wait for a condition and not a fixed time.
Done when: every step above was answered wrong and right at both sizes and each replay mark and ruling claim was worked out by hand once.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 390×844 and 360×640 with `agent-browser` (session `a-looks`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-looks/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-looks.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-looks.md`.
