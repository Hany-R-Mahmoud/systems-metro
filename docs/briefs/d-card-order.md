# Brief: the rule for the first puzzle comes early on the card

A station opens with a card of 3 to 6 short points, then a puzzle. On a small phone only the first two or three points show; the rest are behind a "More" button. On 59 stations a rule that the first puzzle needs is stated after the third point, so new players miss it. You fix this for the stations in your input file.

## Work

Input: `.logs/cards/<group>-in.json`. For each station: `points` (today's card), `step1Rules` (rules the first puzzle can need), `otherCardRules` (rules needed later).

1. State every `step1Rules` rule that the card covers today within the first THREE points. Within the first TWO where the card still reads in a sensible order.
2. Do it by reordering, merging and splitting points, and by shortening sentences. Nothing else.
3. Keep every fact on the card: every number, limit, "in this game" / "here" note and exception. A fact pushed out of an early point goes to a later point. Add no fact.
4. The first point still says in plain words what the thing is for. It can state a rule as well.
5. A card must teach in order: never use a term before it is explained, no "it", "that" or "the first two" without a clear noun before it on the card. Read your card from top to bottom once more after writing.
6. 3 to 6 points, each at most 160 characters. Shorter is better, one idea each when possible. The first three together: at most the old `firstThreeLength` plus 15 characters. If that is impossible, stay as close as you can and say so.
7. If a `step1Rules` rule is stated on no point of today's card, do not add it. Give it 0 in `where`.
8. Plain English for an adult new to the topic. Your own wording; do not search the web or open any other site or repository.
9. If a sensible order is impossible for a station, give today's points unchanged and the reason in `left`.

Example. Before: 1 "DNS turns a name like example.com into the address your device needs before it can connect." 2 "Your device asks a resolver, which does the legwork and returns the final answer." 3 "With nothing cached, the resolver asks a root server, then a .com server, then the domain's own server." 4 "The first two only point onward. The domain's own server holds the address." 5 "The resolver keeps what it learns until the time to live (TTL) runs out, and starts from the closest server it still knows."
After: 1 "DNS turns a name like example.com into an address. A resolver finds it for your device." 2 "With nothing cached, it asks a root server, a .com server, then the domain's own." 3 "It keeps what it learns until its time to live (TTL) ends, and starts from the closest server it still knows." 4 "Root and .com servers only point onward. The domain's own server holds the address." 5 "The resolver does the legwork and returns the final answer. Then your device can connect."

Output: write `.logs/cards/<group>-out.json`, a list of `{ "id", "points": [...], "where": { "<rule id>": <number of the point that first states the part of the rule needed to decide the puzzle, or 0> }, "left": "" }` with every step 1 rule in `where`. Parse it again after writing. Write no other file, change nothing under `content/`, run no test, build or browser, commit nothing.

## Second read

You get another group's file. For each station compare `points` in `<group>-out.json` with `points` in `<group>-in.json`, and read the new card from top to bottom as a newcomer.

Check: (a) the order makes sense and no word is used before it is explained; (b) no fact, number, limit or note of the old card is missing, changed in meaning or added; (c) each `where` number is right; (d) the new sentences are true against the rules given.

Output: write `.logs/cards/<group>-read.json`, a list of `{ "id", "ok": true or false, "problem": "", "fix": [points] or null }`, one entry for each station. For `ok: false` give the exact fault and a full corrected list of points under the same limits. Be strict on (a) and (b); do not change wording for taste.

## The pass line (K1319)

"A scenario passes only if every target it sets holds" and the cost sum may stay on a late point: the build board itself shows every target and the cost of every part. Give its real point number in `where`.
