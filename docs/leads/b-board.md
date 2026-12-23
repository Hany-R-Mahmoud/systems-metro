# Lead B, Board

Read `docs/leads/COMMON.md` first. Your worktree: `.worktrees/b-board`, branch `lead/b-board`, progress file `docs/progress-b.md`.

## Specs
B1 to B3 in `main-prompt.md`: the diagram board, the 17 pieces, and the templates `order`, `trace`, `place`, `connect`, `sort`, `mark`, `dial` (contract sections 4 and 5).

## Order
1. Plan the board's data model from the `diagram` shape in contract section 3.2 and the answer shapes in section 4. Red-team it.
2. B1: board and pieces. Pieces are SVG drawn in code with the colour tokens of contract section 8; lead A ships the token file, so until it is on `main` read the hex values from the contract.
3. B2: `order` and `mark` first, because the greybox and the gold families use them, then `trace`, `place`, `connect`. Send `MERGE READY` after `order` and `mark`.
4. B3: `sort`, `dial`, then the keyboard and phone passes for all seven.

## Checks
- Until lead A's scaffold reaches you, check templates on a plain test page you own under `game/src/play/_dev/`, fed with the gold cases in `data/cases/` and compared with `data/expected/`. Remove it before your last merge.
- Every template: pointer and keyboard, 390×844 and 1280×800, touch targets of at least 44 px, reduced motion honoured, no worded choice buttons.
- Each template has a unit check that mounts it with a gold case, submits the expected answer through its API and gets it back unchanged.

## What the others need from you
- Lead A calls `mount(el, { family, view, case, onSubmit })` and expects `{ destroy() }`.
- Lead C builds the `build` template on your `mountBoard`. Give it the board API first.
- Lead D writes a `view` object per family. Write `docs/template-views.md`: for each template, the `view` fields it reads, with one example from a gold family. Send it with your first `MERGE READY`; lead D waits for it.

## When your specs are done
Tell the dispatcher. It will give you lines of content from lead D's list.
