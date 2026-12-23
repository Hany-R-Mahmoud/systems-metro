Goal: play the cause steps the prompt names in the real game, as a new player would, and list what is wrong. Look and report: fix nothing.
Worktree: the one the prompt names. The only file you write there: `docs/worker-notes/c-cause-play-<part>.md`, with the part the prompt names. Temporary scripts go in `.logs/`.
Read: `docs/worker-notes/a-cause.md` (how lead A played line 4 and what it found; same way, same kinds of fault), section 5 of `systems-metro/design/concept.md`, and for each step its station file, `cases.json` and `expected.json`.
The cause step is the second step of its station. Open the station in the real game (`systems-metro/game/`) with `?seed=1&hook=1`. The first step may be passed with the hook; the cause step is played with the board's own controls (presses, slider, tray).
For each step:
1. Before you read its `expected.json`: open it at 390x844 and write down, from the screen alone, what is given, what is asked and what a press will do. Can a new player tell? `yes`, `mostly` (what is missing) or `no` (why).
2. At 390x844: play the answer the tempting belief gives. Watch the whole replay, read the ruling. Does the replay show the outcome that made it wrong? Does the ruling say what this answer caused, and is it true for this answer? Then Retry, a right answer, its replay and ruling, Next.
3. At 1280x800: a right answer, its replay and ruling.
4. Faults in wording: a word that differs between the ask, the board, the replay and the ruling; an unnamed unit; a term the station never explained; a hint or the answer given away; a sentence that is false or can be read two ways. In layout: cut or overlapping text, a covered control, page scroll, a target under 44 px, an empty place. In the ruling: missing outcome, wrong numbers, a rule that does not fit. Also console errors.
Judge only what you saw. Quote the exact words on the screen, and look twice before you call something a fault.
The file has: one row per step (given, asked, controls: yes, mostly or no, with a few words); then the faults under `Lead D` (words, cases, `judge`), `Lead B` (templates, board, replay drawing) and `Lead A` (shell, ruling sheet), each with station, size, what was seen, the case id, and `blocks play`, `confusing` or `small`; then what was not played.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Long output to `.logs/`. Never `pkill` or kill by name: stop only a server you started, by its PID; pick a free port of your own. Do not rebuild or edit `systems-metro/game/content/`; if a check changes a generated file, say so and leave it. Screenshots only in `/private/tmp/claude-502/s/850531324409/scratchpad/codex-debug-screenshots/cause-<part>/`; delete only that subfolder at the end. If a hook or permission check blocks a command, retry it once later; if it fails again, stop that part and report the exact error. Step cap about 60 tool calls; if you reach it, write what remains and report.
Report in 12 lines or fewer: steps played, the `mostly` and `no` ones, each fault that blocks play or confuses, counts per owner, what was not played.

Part `L1112` only (L11-S02, L11-S03, L12-S08), also:
- The two outcome sentences in the ruling are new. For a wrong and a right answer, at both sizes: shown whole, readable, true, and in the same words and units as the board and the replay.
- L11-S02: the thief's time now reads as minutes and seconds in the replay badge and in the ruling. Find a case and an answer that give the longest one (such as `119 min 50 s`) and look at it at 390x844 in the replay: is it whole, on one line, and clear of its neighbours? The case may be opened through `tests/b/mount.mjs`.
- Faults in these three go under `Lead C`.

Parts `L09a`, `L09b` and `L10` (added later). Every cause step now returns outcome sentences that the ruling shows. For each ruling you read, wrong and right:
- They are there, whole on the screen, true for this answer, and in the words and units of the task and the board. A wrong ruling makes the reason plain, without a hint.
- The cause step may be the second or the third step of its station: find it by its family name, which ends in `-cause`.
- Faults of the three lead C steps are not yours. In the file, name each station in full (`L09-S02`) in every table row, and give the columns Station, Size (`phone`, `desktop` or `both`), Seen, Case, Weight.
Part `L10` also looks at a sample of the steps played before (`docs/worker-notes/c-cause-play.md`): L02-S08, L03-S03, L06-S06 and L07-S05, on the phone, the tempting belief's answer only. Say for each what the ruling's sentences are, and whether they now tell the player why it was wrong.
