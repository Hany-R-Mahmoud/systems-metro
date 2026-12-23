# a-cause notes

Status: done. Uncommitted on `a/core`. Over the step cap (about 115 tool calls against 60).

## Fixed (shell)
- Board cue after the ruling: `.sm-ui-play-board` takes the ruling text's `has-more` line and shade, and `tabindex=0` with the name "Board" (`play.board`) while it scrolls. The dial template scrolled inside `.sm-dial-list`, so a host rule in `ui.css` lets that list grow after the ruling and the board area is what scrolls. Seen on S08 first step at 390x844: cue shown, End scrolls, cue gone at the bottom. All four second-step boards fit at 1280x800 and show none.
- First focus on a dial step went to the spent "−" button (dashed ring). It now goes to the slider. Seen at 1280x800.

## Can a new player read the second step (390x844)
| Station | Given | Asked | Where moves go |
| --- | --- | --- | --- |
| S04 lifetime | Yes | Mostly: "trips" never says "to the origin" | Yes: one slider and Run |
| S05 LRU | Yes | Yes | Mostly: "Your reads" is clear, but strip places 4 and 5 stay blank after adding, so the link to the strip is lost |
| S06 LRU and LFU | Yes, but four rules to read | Yes | Same as S05 |
| S08 wait limit | Partly: a wall of five facts; the lock's behaviour takes several reads | Yes | Yes: one slider and Run |

**Best for the owner's style gate: L04-S04** (one slider, a three-box drawing, and the replay shows "trips 4" against 2 allowed).

## Faults
| Station | Step | What happened | Whose |
| --- | --- | --- | --- |
| S05, S06 | 2 | Open places in the strip (`{ "entry": n }`) stay blank after reads are added; template-views section 9 says they show the read | B (`mark`) |
| S05 | 2 | The tray numbers its slots 1, 2; the strip numbers the same places 4, 5 (7, 8 on retry) | B |
| S04 | 2 | Replay hides the chosen lifetime | B |
| S04 | 2 | "Trips" does not say to where | D |
| S06 | 2 | Ask and tray say "reads", strip says "Uses" | D |
| S06 | 2 | Replay: the "Left / Your call" box is cut off at the bottom; "Your call" is not what was asked | B |
| S06 | 2 | Replay draws one cache for a question about two; the LRU drop is only a sentence, then the shelf reorders for LFU | D (frames), B |
| S05, S06 | 2 | Phone, after the ruling: the "Right"/"Wrong" bar can sit under the sheet (S06). The new cue covers it; not re-seen on S06 after the fix | A (fixed) |
| S04, S05, S06, S08 | 2 | A wrong ruling gives the rules only, not what this answer caused ("4 trips, 2 allowed", "A left, not B") | D or B (`judge` notes) |
| S09 | ruling | Source "Systems Metro, the Build Under Load model" and one "Simplified model": correct | none |

## How it was run
- `?seed=1&hook=1`. First steps were passed with `__sm.finish()`, not by hand; second steps were played through the template's own buttons and slider (slider value set by script).
- Phone: wrong, replay, ruling, Retry, right, ruling, Next on S04, S05, S06, S08. The right-answer replay was looked at on S04 only.
- Desktop: right answer on all four, replay skipped.
- Console and page errors: none, read after S04, S05 and S06, S08, and the desktop runs.
- S09 was ruled with `finish()`, so its meters did not match the verdict; that is the hook, not the game.

## Checks
- `node --check src/ui/play-host.js`: passes.
- `node --test tests/a/*.test.mjs`: 60 pass, 0 fail.
- `game/content/`, `game/sw.js`, `game/art/index.json`: restored with `git checkout --`.
