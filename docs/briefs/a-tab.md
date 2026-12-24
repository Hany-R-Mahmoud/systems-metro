# Brief a-tab

Goal: two small changes to the ruling sheet are true in a browser: the Tab order on short phones (`src/card/ruling.js`, `arrange`) and the sheet that shrinks while a replay is played again (last rule of `styles/ui.css`).
Files you own: `systems-metro/game/src/card/ruling.js`, `docs/worker-notes/a-tab.md`. The rule in `ui.css` stays as it is, letter for letter: lead B measures with it.

Serve the game (`?seed=1`), one station with a long ruling and one with a short one, a wrong and a right ruling.
1. Keyboard only. At 360x640: focus starts on the verdict, Tab goes to Retry or Next, then into the text (when it scrolls) and its source link; Shift+Tab goes back the same way; Enter on Retry or Next works. At 390x844 and 1280x800: text and link first, then the button. Resize 360x640 to 390x844 and back with a ruling open, once with the focus on the button and once in the text: is the order right, is the focus kept, does the text still scroll and show its shade?
2. The class `is-replay` isn't on this branch yet, so set it by script on `.sm-play` with a ruling open, then take it off. With it, at 360x640, 360x800 and 390x844: only the verdict line is left, no empty box, no page scroll, height of the sheet before, during and after. Without it: the sheet is back whole, with its shade, and Tab reaches Retry or Next again. At 1280x800 nothing changes. With the focus on Retry when the class comes: where does the focus go, and is anything lost?
Fix only what is wrong in `ruling.js`; `node --check` it and run `node --test tests/a/*.test.mjs` if you did. Notes: what you saw per size, in a short table.
Done when: 1 and 2 are answered for every size named.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 360×640 and 390×844 with `agent-browser` (session `a-tab`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-tab/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 30 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-tab.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-tab.md`.
