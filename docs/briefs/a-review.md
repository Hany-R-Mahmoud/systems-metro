# Brief a-review

You did not build this game. Judge it against its frozen contract; fix nothing.
Your prompt names a prompt file. Read it and follow it, with the skill it names. This page only adds what this package has and lacks.

- Package: `systems-metro/` in worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`.
- There is no `brief.md`: the owner's words are in `requirements.json` and `data/owner-words.md`. Never open the repository named there, or its site.
- There may be no `qa/shots`, `qa/video` or `qa/audio.json`. Take your own screenshots into `systems-metro/qa/review-shots/`, by real input, at 390x844 and 1280x800. The game has no sound.
- Play at least one whole line to its end card, one station of line 13, a wrong answer with Retry, the transfer code, and the game offline after one visit. Open cards of at least two stations on every line for R4, R13 and R15.
- Requirements about the team, the parallel work or token use can't be seen in the game: `not_assessed`, with that reason: R8, R9, R10 and R21. Judge each of the other 20: `built`, `broken` or `missing`, and `not_assessed` only if you truly could not see it. Don't mark one `built` without a screenshot that shows it.
- Point 5 of the skill: the game tags no action with a rule. Say so in `tagAudit`; it is a known limit (`docs/verify-limits.md`).
- `reviewer` is "independent reviewer (Sonnet 5.6), a-review". Write the verdict only to the path in the prompt file, and your pictures only to `qa/review-shots/`.

Use `agent-browser` with your own session name (run `agent-browser skills get core` first). One browser. Before you start it read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Close the session and stop your server when done, by its PID. Never run `pkill`, `killall` or a kill by process name.
Rules: change nothing under `systems-metro/game/`: the build is frozen and one changed byte voids every review. No git commands that change anything; no sub-agents; no test suites; no `npm` command or anything that fetches a package.
Step cap: after about 100 tool calls stop starting new work, write the verdict with what you have, and mark the rest as not assessed.
Report in 14 lines or fewer: first line the verdict, then the counts, every fault ordered by how much it hurts a player (screen, size, what is wrong, picture), and what you could not judge.
