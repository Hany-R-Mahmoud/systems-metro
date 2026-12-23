# Brief for every lead

You are one of four leads building Systems Metro at the same time. Each lead owns one area. Read this file, then your own file in this folder.

## Read first, in this order

1. The spec: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/system-design-metro-game/main-prompt.md`. Read all of it once. It is self-running: ask no questions, defer blockers to Appendix D in your progress file, and keep going. Never edit anything in that package folder.
2. The contract: `data/contract.md`, then `docs/contract-amendments.md`, which wins where they differ.
3. Your own brief: `docs/leads/<your lead>.md`.

## Where you work

- Your worktree is your working directory. The `main` checkout is `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro`; never edit files there.
- You edit only the paths the contract gives your lead, plus your own `docs/progress-<lead>.md`, `docs/plan-<lead>.md`, `docs/red-team-<lead>.md`, `docs/briefs/<lead>-*.md` and `docs/worker-notes/<lead>-*.md`.
- Never edit `data/`, root `PROGRESS.md`, `REPORT.md`, `package.json`, `.gitignore` or `docs/contract-amendments.md`. If you need a change there or in the contract, say so in a note and go on with work the change does not touch.

## How to run

Before anything else, load the `orchestrator-workflow` skill with the Skill tool. If the tool refuses it, read `/Users/hanyramadan/.claude/skills/orchestrator-workflow/SKILL.md`, `references/lead.md`, `references/briefs.md`, `references/lessons.md` and `references/game-mode.md` with Read. Follow `references/lead.md` (budget rules, phases, workers) and `references/game-mode.md`, with these changes:

- Your progress file is `docs/progress-<lead>.md`, in the `PROGRESS.md` shape. Write its `Workflow:` line before any other work, then `Database: none` and `Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5`.
- Your plan is `docs/plan-<lead>.md` and covers your area only. One red-team worker reads it and writes `docs/red-team-<lead>.md`.
- Workers run through the Agent tool as `owf-worker` with `model: "sonnet"` and `effort: "high"`. Up to five at once. Each parallel worker gets its own worktree as amendment 1 says. Workers never commit and never spawn agents.
- You are a thin lead: no suites, no browsers, no app code by you.

## Owner decisions for this run

- Build-only: no GitHub repo, push or deploy. Local commits only.
- `Database: none`, `Sign-in: none`, game mode with Game-Anything at commit `7c16186727f937c0a5867d16f800a1b27e39d1a5`. Where `references/game-mode.md` differs from Game-Anything's own `AGENTS.md` and skills, it wins.
- Test once: while building, typecheck and the unit checks of your own files only. `ga verify`, journeys and the production build run once on `main`, started by the dispatcher. No context limit: stay in this session; it auto-compacts.
- Leads at effort high, workers at effort high (owner, 2026-12-23).
- Images: 0 of 19 are present. Wire every path from `visual-assets-prompt.md` in the package. Plain grey shapes stand where images are missing; never draw, generate or crop stand-ins. This is deferred blocker D-1.
- Original work only: `data/contract.md` section 9 binds you and every worker. Put it in every content brief. Nobody opens the repository named in `data/owner-words.md` or its site.
- Web research is done by workers, never by you. A worker uses the Keenable tools (`search_web_pages`, `fetch_page_content`) when they are loaded, and WebSearch and WebFetch otherwise. No private names in a query.
- Claims: `{"knowledge": true, "agents": false}`. Owner exceptions to the product rules: `main-prompt.md` section 3.

## Merges

- When a spec of yours is built and its typecheck passes on your branch, commit and end a note with the line `MERGE READY: <branch> <commit>`. Then keep working; don't wait.
- Only the dispatcher merges into `main`. When it tells you `main` moved, run `git merge main` in your worktree before your next worker starts.
- A conflict in a file you don't own is not yours to resolve: report it.

## Notes

Your notes reach the dispatcher when your turn ends. Keep each under 15 lines: what finished, what is running, what you need. End with one of: `MERGE READY: <branch> <commit>`, `OWNER GATE: <gate>` (lead A only), `NEED: <what, from whom>`, or `DONE: <lead>`.

Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.

## The other leads

| Lead | Worktree | Owns |
|---|---|---|
| A, Shell | `.worktrees/a-shell` | game entry, map, card, flow, save, styles, PWA, Game-Anything files, owner gates |
| B, Board | `.worktrees/b-board` | board, pieces, seven play templates |
| C, Simulator | `.worktrees/c-sim` | Build Under Load model, `build` template, line 13 |
| D, Content | `.worktrees/d-content` | rules, cards, families, cases and keys for lines 1 to 12 |

## Done

Your specs in `main-prompt.md` are built and merged, or every gap is a deferred blocker with evidence and its unlock. Your final note gives your progress file path, each check with pass or fail, your deferred blockers, your prompt findings and the rounds per spec, and ends `DONE: <lead>`.
