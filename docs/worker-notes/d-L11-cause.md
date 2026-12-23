# d-L11-cause

## Done

- `crack-cost-cause` (L11-S02) and `revoke-window-cause` (L11-S03): oracle, 7 cases each, keys, `solve.js` with `replay`, view, hand-written answers, station step.
- `check.mjs --family` for each and `--line L11`: 0 failures. Level 1 runs on seeds 0 to 99 against the oracle.
- Boards and replays seen at 390x844 and 1280x800: no page scroll, no small targets, no page errors.

## Choices to review

- Hash: the dial counts repeats in thousands (1 to 100) and one repeat is one hash at game speeds. The times are game times, not real ones.
- Token: the block can come the moment a token is issued, so the worst case is lifetime plus clock margin. Renewals are counted over a period of steady use; the first token is not one, and none is made at the last minute.
- Token: the goal says "blocked", as the call step does, not "signed out".

## Open

- Board code (lead B): with reduced motion, a replay without a strip still shows a first column headed "Read", left empty.

Later (lead C): `judge` returns `notes`, two outcome sentences for the ruling, as lead D's brief asks. The thief's time reads as minutes and seconds in the ruling and in the replay.
