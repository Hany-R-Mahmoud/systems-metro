# Brief a-pics2

Goal: all 154 pictures of the owner's second batch sit well in every place that shows them, and the style gate stills are taken again with them. The owner's one worry was the pictures.
Files you own: `systems-metro/game/styles/{world,card,screens,ui}.css`, `systems-metro/game/src/main.js`, `src/ui/{frame,howto,play-host,progress,credits,offline}.js`, `src/card/`, `src/world/`, `systems-metro/production/evidence/style/`, `docs/worker-notes/a-pics2.md`. Template and board files (`src/play/`, `src/board/`, `styles` of theirs) belong to other leads: note a fault, don't fix it.
Read: amendment 5 in `docs/contract-amendments.md`, `docs/worker-notes/a-pics.md`, the "What the owner would see" list in `docs/worker-notes/a-gate.md`, `systems-metro/design/concept.md` sections 2 to 5.

1. Run `node systems-metro/tools/build.mjs` once, serve the game, and look at every place at 1280x800 and 390x844:
   - station sign (the card): one station from each of the 13 lines, a one-challenge station and a two-challenge station; with the picture and the diagram together. On L13 stations see whether `rush-hour` (red track) still shows beside the station's own picture: one picture is enough there, the station's own.
   - station list on the line page: the small pictures of all 13 lines, the names still aligned, no row pushed apart.
   - line banner on all 13 line pages. The picture is 3:1. Does the line's older picture beside or under it now say the same thing twice? If so show only the banner. Lines 9 and 11: a train is cut at the right edge of 9, a station ring sits on the train of 11; both are in the drawing, leave them.
   - line-complete card for all 13 lines, each with its own `line-end-<nn>`; network-complete card.
   - six poses: wave, point (how to play from the menu), cheer (right ruling), oops (wrong ruling), think, rest (offline, install). After the replay only, never covering the ruling's words, Retry or Next, never pushing them below the fold on the phone.
   - opening card of a workshop station and of a journey station (`play-workshop`, `play-journey`).
   - three how-to panels on the first visit and from the menu; offline page; empty progress page.
   `?seed=1&hook=1` and a prepared save are fine for reaching a screen.
2. Judge each as the owner would: too small to read, stretched, blurred, cut off, a visible background edge against the page, a large gap round it, text or a control pushed off the screen, layout jumping when it loads. Fix it in your files. Pictures stay as they are: size and place only. Text and controls win when there isn't room.
3. After the fixes, take the stills again without `?hook=1`, exact size, device scale 1, everything loaded, same file names: `title`, `howto`, `map`, `line-04`, `card` (L04-S05), `play`, `replay`, `ruling-wrong`, `ruling-right`, `cause` (L04-S04 second step, slider moved), `rush-card` and `rush-play` (L13-S01), `line-end` (hook is fine), `progress`. New: `journey-card` (L04-S02), `line-13`, `network-complete` (hook is fine), `offline`. Leave `target-set.json` as it is and don't run `ga checkpoint`.
4. Open one `place` station on the phone, answer wrong, and look: do the right-answer chips still cover a box? A fix has just been merged. Yes or no in your report, no still.
5. Open every new still with Read. In your notes: what you fixed, what stays wrong and whose file, console errors of the run, and any picture that looks badly drawn (file name and what is wrong), because only the owner can replace it.

Working fast: the two sizes don't depend on each other, so use two browser sessions (`a-pics2-d`, `a-pics2-m`) and send independent commands in the same message. Wait for a condition, not a fixed time.
At the end put `game/content/`, `game/sw.js` and `game/art/index.json` back with `git checkout --`.
Done when: every place in 1 was seen at both sizes with the real picture, the faults in your files are fixed, all stills are new and opened, `node --check` passes on changed files and `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-pics2`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-pics2/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-pics2.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-pics2.md`.
