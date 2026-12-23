Goal: see four reworded rules and one reworded label on a phone, in the real game. A short look, not a review.
Work in the worktree the prompt names. The only file you write: `docs/worker-notes/c-look-rules.md`.
Read: `docs/worker-notes/c-cause-play-L1112.md` (how these steps were run). Use the game in `systems-metro/game/` as it is; its `content/` is generated: do not edit or rebuild it.
At 390x844:
1. L12-S08 cause step (`warm-or-cold-cause`): the fact "After a request" is whole, its label is not squeezed into a narrow column, and it reads one way only. Then a wrong answer: scroll the ruling to its end and read K1227 and K1232.
2. L11-S02 cause step (`crack-cost-cause`): a wrong answer; the ruling's K1107 says "thief".
3. L11-S03 cause step (`revoke-window-cause`): a wrong answer; K1118 says "the token issuer (the authorization server)".
4. L12-S08 first step (`warm-or-cold`): a wrong answer; K1227 again.
For each rule: the exact words on the screen, the same as in `content/knowledge/L11.json` or `L12.json`, whole after scrolling, and in the words of the board. Say if a rule is not shown at all. No console errors.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name: stop only a server you started, by its PID. Screenshots only in `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/look-rules/`, deleted at the end. If a hook or permission check blocks a command, retry it once later; if it fails again, stop that part and report the exact error. Step cap about 25 tool calls.
Report in 8 lines or fewer: each of the five as `fine` or what is wrong, and what was not seen.
