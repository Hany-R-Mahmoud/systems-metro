# Brief a-rest2

Goal: which tasks can't be played on a turned phone, and the last two leftover points of lead A.
Files you own: `systems-metro/game/src/ui/play-host.js`, `systems-metro/game/styles/ui.css`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-rest2.md`.
Read: `docs/worker-notes/a-final2.md` only. Helpers: `lib.mjs` in `/private/tmp/claude-502/s/987697445908/scratchpad/a-rest/`.

Before each browser run read the first number of `uptime`. Above 20: wait with `sleep 100` and read it again, at most 3 times; still above 20, write down what is left and report at once. The lead starts you when the machine is free.

Write ONE script per point that drives a fresh browser session and saves its stills, run it, then look at the stills. In this order:
1. A turned phone before Run: one station of each template (`mark`, `order`, `sort`, `trace`, `place`, `connect`, `dial`, `build`), at 844x390 and 740x360. For each: can every card, target and Run be scrolled to and pressed (`elementFromPoint` at its middle after `scrollIntoView`), yes or no, with one still where the answer is no. Known: L04-S01 (`place`) at 740x360 fails. The templates scroll only up to 700 px wide (`game/src/play/play.css` line 70, `play/place/place.css` line 39). This list goes to lead B: fix nothing here.
2. Read the two "Lead A" tables in `docs/worker-notes/c-cause-play.md`. For each row look once at its station on this build and answer solved or not (one script over the list, 390x844, wrong ruling and before Run). Change nothing for these.
3. L09-S05 step 3 at 390x844, wrong: two long sentences in the ruling. Both readable, with the shade when there is more; fix only if one can't be reached.
Stills to `production/evidence/greybox/`, numbers from 170 on. Fix only point 3; the rest in a table with whose file.
Done when: an answer for 1 to 3, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no test suites, journeys or production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at the size in question with `agent-browser` (session `a-rest2`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-rest2/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-rest2.md`, and report.
Report in 12 lines or fewer: first line the templates that fail on a turned phone, then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-rest2.md`.
