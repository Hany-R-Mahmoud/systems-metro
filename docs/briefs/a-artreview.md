# Brief a-artreview

You drew none of this. Judge how the game looks; fix nothing.
Your prompt names a prompt file. Read it and follow it, with the skill and the rubric it names. This page only adds what this package has and lacks.

- Package: `systems-metro/` in worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`.
- English only. Platforms: desktop 1280x800 and phone 390x844, at device scale 1.
- There is no `design/references.md` and no `design/refs/`. The owner approved the look from `production/evidence/style/`; compare with those stills, and name the missing board as a gap, not as a score.
- What the owner chose: a flat metro map, signs and boards drawn in code, pictures only in framed cards, no cast, no idle motion, no sound (`ga.json`, R13 to R15). Score what the rubric says all the same, and list separately which low scores follow from these choices and which are faults that can be repaired.
- Capture by real input into `systems-metro/qa/art-shots/`: both openings, the map, a line, a card, a busy board in play, a wrong ruling, a replay frame, the line-complete card, a `build` station of line 13. Distinct files for `visualEvidence.openings.en.desktop`, `openings.en.phone`, `midPlay` and `result`.
- Known drawing faults the owner has a list of: `line-13`, `line-end`, `rush-hour`, `line-banner-09`, `line-banner-11`; small drawings in big frames: `station-L13-S01`, `station-L07-S02`, `station-L07-S03`, `station-L09-S01`, `play-journey`, `empty`. Say whether you agree; look for others.
- You are the visual reviewer: decide `pass` or `fail` yourself and set `visualReviewerDecided`. The owner's own look comes later and is separate. `reviewer` is "independent art reviewer (Sonnet 5.6), a-artreview".

Use `agent-browser` with your own session name (run `agent-browser skills get core` first). One browser. Before you start it read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Close the session and stop your server when done, by its PID. Never run `pkill`, `killall` or a kill by process name.
Rules: change nothing under `systems-metro/game/`: the build is frozen and one changed byte voids every review. No git commands that change anything; no sub-agents; no test suites; no `npm` command or anything that fetches a package.
Step cap: after about 100 tool calls stop starting new work, write the verdict with what you have, and mark the rest as not assessed.
Report in 14 lines or fewer: first line the verdict, then the counts, every fault ordered by how much it hurts a player (screen, size, what is wrong, picture), and what you could not judge.
