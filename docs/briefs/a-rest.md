# Brief a-rest

Goal: lead A's leftover small points after the greybox gate.
Files you own: `systems-metro/game/src/main.js`, `systems-metro/game/src/ui/howto.js`, `systems-metro/game/src/ui/play-host.js`, `systems-metro/game/styles/ui.css`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-rest.md`.
Read: `docs/worker-notes/a-final2.md` only. Helpers: `lib.mjs` in `/private/tmp/claude-502/s/987697445908/scratchpad/a-final2/`.

Before each browser run read the first number of `uptime`. Above 20: wait with `sleep 100` and read it again, at most 3 times; still above 20, write down what is left and report at once. The lead starts you when the machine is free.

Write ONE script per point that drives a fresh browser session and saves its stills, run it, then look at the stills. In this order:
1. Labels: the title, How to play (Start on an empty save), the map, a card and a board at 390x844 and 1280x800. The words under the title are now two spans set in `main.js`: same text, same wrapping, nothing moved against stills `01` to `14`; "Got it" is on the 1280x800 screen without scrolling. Fix if not (`main.js`, `ui/howto.js` are yours for this point).
2. A turned phone at 667x375 and 740x360: a wrong ruling on L04-S05 step 1 and on one `place` station: the ruling and Retry on the screen (rule in `ui.css`, 600 to 899 wide and at most 500 high). Fix if not.
3. Focus: after a wrong ruling press "See it again" at 390x844 with the keyboard. When the ruling shrinks to its title and when it comes back, focus is on something visible, never on the page body. Fix it if not.
4. L09-S07 card at 360x640 and 390x844: no point cut on any page of More, last page's button reads "Less", Start on the screen.
5. L06-S05, the `ring-place-cause` step: does the replay's first picture, the new node joining between two neighbours, agree with its caption?
6. Read the two "Lead A" tables in `docs/worker-notes/c-cause-play.md`. For each row look once at its station on this build and answer solved or not (one script over the list, 390x844, wrong ruling and before Run). Change nothing for these.
7. L09-S05 step 3 at 390x844, wrong: two long sentences in the ruling. Both readable, with the shade when there is more; fix only if one can't be reached.
Stills to `production/evidence/greybox/`, numbers from 140 on. Fix only points 1, 2, 3 and 7; the rest in a table with whose file.
Done when: an answer for 1 to 7, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no test suites, journeys or production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at the size in question with `agent-browser` (session `a-rest`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-rest/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
If calls run short, leave out 7, then 6. Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-rest.md`, and report.
Report in 12 lines or fewer: first line "rest: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-rest.md`.
