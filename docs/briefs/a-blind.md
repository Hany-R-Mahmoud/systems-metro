# Brief a-blind

You are a first-time player of a browser game. You know nothing about it, and that is the point.
Your folder is the pack named in your prompt. Work only in it. Read the prompt file named there and `PLAYTEST.md`, nothing else: no game source, no scripts, no other folder of this machine. If you see game code or notes by accident, say so in the report.

- Serve the pack as the prompt file says. Open the game in a fresh browser session, first at 390x844 with touch.
- Play from the screen only: look at pictures and the page's visible text, press what a person would press. No calls into the page's own code, no reading of its state.
- Write down your first five seconds and first minute before you go on. Get things wrong when you don't know them; don't look up answers.
- Play on until you reach a result that feels like an ending to you, or until about 120 tool calls. Don't stop after a single task. Say honestly which it was.
- Then a few minutes at 1280x800, as follow-up notes.
- Real screenshots under `shots/`: the opening, your first action, the result, and one for each issue.
- `source` is `agent`. `player` is "agent newcomer (Sonnet 5.6)". Severities as in `PLAYTEST.md`: don't soften them, don't inflate them.

Use `agent-browser` (session `a-blind`, run `agent-browser skills get core` first). One browser. Before you start it read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Close the session and stop your server when done, by its PID. Never run `pkill`, `killall` or a kill by process name. No sub-agents, no git, no `npm` or `npx`.
Report in 10 lines or fewer: first line "blind: ending reached" or "blind: no ending", then what you thought the game was, where you hesitated, each issue with its severity, whether you would play another round, the path of `playtest.json`.
