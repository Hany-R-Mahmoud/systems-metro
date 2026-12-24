# Call-step ruling notes (contract amendment 8)

## What is where

- `systems-metro/game/src/play/notes.js`: the English text and `wrongNote(template, view, answer, accepted)`.
- `systems-metro/game/src/play/answer.js`: the default judge adds `notes` to a wrong result; a connect answer with a non-list pair no longer throws.
- `tests/d/check.mjs`: `checkNotes` and its own counting (`tally`, `isTrue`, `tries`); `allAnswers` now also lists `order` and `sort`.

## Choices where the brief was silent

- Mistakes, for picking the closest accepted answer: the numbers in the sentence plus wrong switches. An order-only mistake in `mark` counts 1.
- A view with an ordered and an unordered order part (`cache-aside`, `log-repair`): only unordered parts wrong gives the `mark` sentences; both wrong gives "N of M places are wrong.".
- A sentence that does not end in "wrong" is joined to the switch as ", and the switch is wrong.".
- `trace` counts the start among the stops.
- `sort` with items left out: "N of M are not in the right group."; `place`: "N of M places are wrong.". The page cannot submit either.

## Checks still to run (stopped 2026-12-24, machine overloaded)

- Passed: the 4 gold families, lines 04, 11, 12, `wait-time`, `tests/b/answer.check.mjs`.
- To run: lines 01, 02, 03, 05, 06, 07, 08, 09, 10, 13; `tests/b/` `connect`, `dial`, `mark`, `place`, `families`; `tests/c/check_handover.mjs`.
- `connect.check.mjs` exited 1 (11 pass; the 12th, "connect-nine desktop: reveal of a wrong answer", never reported). Not compared with the old `answer.js`.
- `dial.check.mjs` was cut off by the stop (4 pass, 1 cancelled).

## Not done here

- `systems-metro/game/sw.js` does not list `src/play/notes.js` yet. Run `node systems-metro/tools/build-sw.mjs` before the next release, or offline play cannot load `answer.js`.
- The board reveals against `solve`'s answer, the note counts against the closest. No call-step family has `accepts` today, so they never differ.
- No call-step family lists tempting or extreme answers, so the test makes them: extremes and every one-step change.

## Later change: order and trace with another length (lead D, after lead A's phone look)
The length and the mistakes are said apart, over all parts together:
- "Your route is 4 stops short." / "Your route is 2 stops too long." (order: "Your order is 2 steps short.")
- with mistakes in the rest: "Your route is 4 stops short, and 1 of your 3 stops is out of place." / "Your route is 2 stops too long, and 1 of the rest is out of place."
- several parts: "Your routes are ..." (trace), "Your lists are ..." (order); one part short and another too long: "Your lists are 1 step short and 2 steps too long.", nothing more.
- "out of place", not "wrong": one skipped stop shifts all that follow, and those stops do belong.
This replaces "N of M places are wrong." and "N of M stops are wrong." for a different length. Same length keeps its sentence. Limit in the test: 100 characters, longest seen 98 (`id-token-walk`, two switches).

## Later change: a card that may be picked twice (`lru-evict`, L04-S05 step 1)
The plain `mark` sentences, unless the count of a card that belongs is off:
- "You picked 1 card too often." / "You picked 1 card not often enough."
- with other mistakes: "You missed 1 and picked 1 card too often." / "You missed 1, and picked 1 that does not belong and 1 card too often."
"You picked 1 too few and 1 too many." is gone.
