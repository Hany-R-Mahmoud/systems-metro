# Systems Metro: concept

Confirmed by the owner on 2026-12-23: "Approve all" and "اعتمد الثلاثة" (the title Systems Metro, the card as the station's sign, and the second steps).

## 1. Title, premise, hook

- **Title:** Systems Metro.
- **Premise.** Every app is a network that requests travel through. Here that network is a metro map: 13 lines, 114 stations, ordered along the path of a request. Each station is one thing that can happen on the way. You read a short sign, then you work on the diagram yourself: place a part, move a request, or build a system that has to hold under load.
- **Hook.** "Call what the system will do, then make it do what you want."
- **One surprising rule** (station L04-S05): just reading something keeps it. A full cache can throw out a newer key and keep an older one, because the older one was read again.
- **The big moment.** The player presses Run and the requests enter the cache one at a time. A, the first key in, is read again and becomes the safest one; C arrives and pushes out B. A person watching can call which key will leave, and see it happen or not.
- **Who the player is.** An engineer keeping a network in working order. Verbs: place, connect, sort, mark, order, set, trace, build. At stake on each attempt: whether the call was right. Over time: the map you have finished.

**Experience targets.** Each is a moment a player would retell.

| Target | Moment | How it comes about | What you would see on a recording |
|---|---|---|---|
| Discovery (main) | "I was sure the oldest one goes. It stayed, because I had read it again." | The player commits to an answer before the rule is played out | A wrong call, a look at the replay, a different call on the next case |
| Challenge (second) | "I got under budget without dropping the availability target." | Parts cost money and every target must hold at once | Parts added, readouts checked, a part removed, then Run |

## 2. The card in a station

The card is the station's own sign, not a page about the station: the line's colour band and number, the station name, the station's ring, 3 to 6 short points, a diagram, Sources and Start, with Back and Map above. The diagram is drawn with the same pieces the board uses. The board stays a clean, plain diagram with no riders or seats: the metro lives in the map, the line band and the station ring. Sources opens a panel of links that open in a new tab.

**Handover.** Start folds the points away. The diagram's cache stays where it is, grows and opens into its slots: the board for this station. With reduced motion the board simply replaces the card.

390×844:
```
[Back]                      [Map]
=== 4  Cache Line ===============
( ) Eviction: least recently used
- A cache holds only a few keys.
- A missing key is loaded.
- When full, the key unused the
  longest leaves.
+-------------------------------+
|   [App] -> [Cache] -> [Data]  |
+-------------------------------+
[Sources]               [ Start ]
```
1280×800:
```
[Back] [Map]
=== 4  Cache Line ===  ( ) Eviction: least recently used =====
- A cache holds only a few keys.  |
- A missing key is loaded.        |  [App] -> [Cache] -> [Data]
- When full, the key unused the   |
  longest leaves.                 |
[Sources]                         |                  [ Start ]
```
Neither screen scrolls. On a phone, if the points don't fit at normal text size, they split into two halves with a "More" control; the diagram stays put.

## 3. From the map into play

Title, Start, map. The map shows all 13 lines with number and name, and 114 rings without station names. Every line is open; a quiet hint suggests line 1. Tapping a line opens it large, with each station's name, state and kind of play. Tapping a station opens its card.

| Finished | What changes |
|---|---|
| Card opened | The station's ring gets a dot |
| A station | The ring fills and gets a tick |
| A line | The line-complete card with the Conductor, an achievement, then one train runs the line on the map |
| All 13 lines | Every ring is ticked and trains run all lines together, once. With reduced motion, trains stand at the line ends |

## 4. The first two minutes

Where a station has a surprise, the card shows the parts and the plain rule and leaves the tempting case to the board; the ruling names it. So the L04-S05 card does not say that a read counts as a use. The first case always contains a re-read: the step names it with `first: "lru-02"` (two slots; reads A, B, A, C). New cases keep a re-read.

| Time | Screen | Hands | What happens |
|---|---|---|---|
| 0:00 | Title: framed picture (grey until the image exists), name, Start | Tap Start | The map draws |
| 0:10 | Map: 13 lines, hint "Suggested: start with line 1" | Tap the yellow line 4 (the hint doesn't lock it) | The Cache Line opens |
| 0:20 | Line view | Tap station L04-S05 | The card appears |
| 0:25 | Card | Read the points; tap Start | The points fold away; the cache opens into two slots |
| 0:40 | Call it: strip A, B, A, C; "Which keys leave, in order?"; one empty row; keys A, B, C | Tap A, the first one in | A goes into the row; tap it there to take it back |
| 0:55 | Wrong call | Tap Run | Replay: A is read again, then C arrives and B drops out beside the called A |
| 1:00 | Ruling | Read, then tap Retry | "A read counts as a use, so the key unused the longest leaves. This game models exact LRU." Source: Redis documentation, Key eviction. B left |
| 1:10 | A generated case, for example three slots; reads A, B, C, A, D | Tap B, then Run | The replay shows B leaving; the call holds |
| 1:25 | Cause it: three slots; reads A, B, C, two empty slots, D; "Add up to two reads so that B leaves" | Tap Next; tap A and C into the slots, then Run | The replay shows B dropping out |
| 1:55 | Done | Tap Next | The ruling closes; the station is finished |

There is no fail state; a wrong attempt costs nothing but the next try. The first move is always one thing: one ordered row of taps.

**Two pictures.** First screenshot: the metro map on plain tile white, the Cache Line lit under the player's pointer with its nine rings, the other lines quiet. Payoff shot: the replay as a key leaves, with the line band and station sign above, three slots, and B dropping out beside the B the ask named.

### The replay after Run

The requests in the strip light up one at a time. After each one the slots show what they hold, and one short line says what happened, such as "C is new: B leaves". A key that is read slides to the safe end. Before a full cache pushes a key out there is a short hold; then the leaving key drops out next to the key the player picked (in a cause step, the key the ask names), so right or wrong is seen before it is read. **Next step** (button label "Step") moves on by one and stops the automatic play; **Skip** jumps to the end. It takes about 4 seconds in all. With reduced motion there is no animation: a still table lists every step with its request, the slots after it and the line. The ruling comes after the replay. When the last step is won, the station's ring in the band fills with its tick.

## 5. Decisions and the three kinds of play

**Call it, then cause it.** Where a rule allows, a station's first step asks what will happen. Its second step gives the outcome and asks the player to cause it. Several answers can be right, so the family judges them (`accepts(c)` or `judge`, contract amendment 2). A second step's goal must fail for the tempting wrong belief.

L04-S05, "Pick the key that leaves": the first step asks exactly that. The second: "Add up to two reads so that B leaves" (three slots; reads A, B, C, your two from A, B or C, then D). Only A, A A, A C and C A work. A player who thinks the oldest key leaves can't pass, because for them A always leaves.

- **Gets a second step:** a rule with something the player can change to move the outcome, such as eviction, expiry, limits, counts or timeouts.
- **One step only:** a plain fact or name (status code families, what each HTTP version changed), a fixed order (opening a connection), and Build Under Load, where building already is causing.

Two more with a real trade:
- L09-S02 "Timeouts". Call which requests are cut off. Then set a timeout that cuts off no more than allowed and still frees the caller in time. Short loses good slow answers; long keeps callers waiting.
- L06-S06 "Quorum reads and writes". Call whether a read can miss the newest write. Then set the read and write counts so it can't, with both still working when one node is down. High counts overlap but survive fewer failures.

The three kinds of play:
- **Diagram Workshop: fixing a drawing with your hands.** L04-S01 "Where caches sit": drag cache pieces into the empty slots of a path from client to data store. A puzzle that clicks into place; the ruling says why a slot was wrong.
- **Request Journey: you are the request.** L01-S09 "Opening a URL, end to end": move the request from the address bar through each part until the page is drawn. Some journeys watch from outside: L01-S03 orders the messages two machines send to open and close a connection.
- **Build Under Load: a trade with no free option.** L04-S09 "Rush hour: offload the database": add a cache and database nodes, watch load, latency, cost and availability against the targets, then press Run. Everything must hold at once. It is marked "Simplified model".

In all three the player moves things on the board. Nobody picks an answer from a row of worded buttons.

## 6. Why play again, and what stays quiet

- A finished station reopens its card and deals a case from `generate`. Its cases are harder than the first case.
- A workshop station then changes the limit as well as the values: more slots, one read fewer or a tighter target, within what the family allows.
- Build Under Load does the same with a tighter target or a higher load, so you may need a different build. No pass count is kept.
- The same rule turns up again further along the map. Every ring can be ticked and every line finished.

No lives, no timers, no points, no leaderboard, no daily streak. The Run replay and the finished line are the rewards.

## 7. The Conductor

The Conductor greets the player from the framed picture on the title and appears on the line-complete card. The mascot comes only once the owner's reference image arrives. Until an image exists its place is a plain grey rectangle. The Conductor never sits behind play and never hints during an attempt.

## 8. Risks and design answers

| Risk | Design answer |
|---|---|
| Long lists on a phone | One line per screen, never the whole network as a list. Card points stay short and split in two halves if needed. Rows of steps or keys in a challenge wrap and stay short enough to fit without page scroll. Sources, Credits and progress scroll inside their own panel |
| 114 names on one map | The map carries line names and rings only. Station names live in the line view |
| The card reads like a lesson | It is a station sign: a few short points, a diagram that turns into the board, one Start. The rule is proved on the board, not explained at length |
| Repeated challenges feel the same | A new case changes sizes and order, and a second visit changes a limit too. Families are reused only where the rule is the same, and the three kinds of play take turns along a line |
| Guessing instead of thinking | A lucky call still has to get past the cause step, which the tempting wrong belief can't pass. A wrong call is replayed step by step, and a retry deals a new case |
| The player works the rule by rote | The player commits first and the game plays the steps only afterwards. The cause step asks for an outcome the rule doesn't hand over. The next move is never marked |
| Colour, motion or pointer not available | Lines always show their number, station states differ by shape, every replay has a still form, and every piece, key and station works by keyboard with a visible focus |

## 9. Accepted follow-ups

Contract amendment 4 holds the binding text. From the last scoring:
- A second step's goal fails for the tempting wrong belief and for the largest or smallest setting.
- The player's own reads go into a tray below the strip; in L04-S05 a single read of A is right too.
- A reopened station asks for harder cases: `generate(seed, tag, 1)`.
- The ruling waits until the template says the replay has ended.

## Scores

| # | Criterion | Score (0-2) | Evidence |
|---|---|---|---|
| 1 | Experience target | 2 | Section 1 gives a moment a player would retell: "I was sure the oldest one goes. It stayed, because I had read it again." |
| 2 | Dynamics chain | 2 | Both targets have a cause and something to film: a wrong call then a changed call, and parts added and removed before Run. |
| 3 | Real decisions | 1 | The worked case has one right order that follows directly from the rule, and only the Build Under Load stations (14 of 114 in the curriculum) describe a trade with several passing answers. |
| 4 | Knowledge in the rules | 1 | The card says "Every read counts as a use" just before the case that turns on it, so the first challenge is recall and apply. |
| 5 | Feedback and first minute | 1 | The replay shows the cause of a loss, but the first move asks for two things at once (which keys stay, and in what order), and the `mark` template as documented has no replay. |
| 6 | Place, cast and screenshot | 1 | The metro map and station sign are a setting, but the play screen is slots and keys with no one reacting, and no first screenshot is described. |
| 7 | Fun to watch | 1 | A watcher can call which key leaves, but the peak is one letter leaving a two-slot box and nothing around it reacts. |
| 8 | Replay | 1 | "Each retry has a new seed that changes sizes and order" is variety in content; a cheaper or sturdier build is offered for Build Under Load only, with nothing that asks for it. |
| | **Total** | **10 of 16** | Pass needs 13, no zero, and 2 on criterion 3. |

Changes that would raise the lowest scores:

1. **Turn the question round (3, 8).** After the first call, deal a goal instead of a prediction: "Add up to two reads so that B survives and A leaves." The player fills an ordered tray (`mark`, `ordered`, `repeat`, `max`) and the family's `judge` accepts any sequence that works. Write in section 5 that every family has such a goal case, not only LRU.
2. **Let the board teach the deciding rule (4, 1).** The L04-S05 card says the longest unused key leaves but not that a read counts as use; the replay shows it and the ruling names it. Require a re-read in the first case and in every generated one, because all gold cases share one tag and `lru-01` has none.
3. **Specify the replay (5, 7).** Requests enter one at a time, a hit slides to the safe end, there is a short hold before a full cache pushes a key out, and reduced motion shows the steps as a still strip. Ask lead B to add it to `mark`, and ask the first move as one thing: "Line up the keys still inside, next to leave first."
4. **Put people on the board (6, 7).** Each request is a rider waiting on the platform, the cache is the seats, and the key pushed out steps off. Use drawn pieces, not the Conductor, and describe the first screenshot and the payoff shot in section 4.
5. **Make a second visit ask for another strategy (8).** A reopened Build Under Load station lowers the budget or raises the load so that the last passing build no longer passes. No score is shown or kept.

Verdict: revise

### Round 2

The place criterion is judged inside the owner's limits: plain work screens, with no pictures or people on the board.

| # | Criterion | Round 1 | Round 2 | Evidence |
|---|---|---|---|---|
| 1 | Experience target | 2 | 2 | "I was sure the oldest one goes. It stayed, because I had read it again" is a moment a player would retell. |
| 2 | Dynamics chain | 2 | 2 | Each target names what causes it and what a recording shows, such as a wrong call and then a different one, or a part removed before Run. |
| 3 | Real decisions | 1 | 1 | The new cause step has several answers, but reading B twice, the obvious move for "keep B", passes, and the call step, one-step stations and fixed orders have one right answer each. |
| 4 | Knowledge in the rules | 1 | 1 | The card now leaves "a read counts as a use" to the board, but 8 of the 9 pairs in the cause step would also pass in a first-in-first-out cache, so the rule barely matters there. |
| 5 | Feedback and first minute | 1 | 2 | The first move is one row of taps, and the replay shows the request that pushed a key out before any ruling words, although `mark` cannot draw that replay yet (change 5). |
| 6 | Place, cast and screenshot | 1 | 1 | The map and station sign make a place, but nothing on the sign reacts during play, and no first screenshot is described. |
| 7 | Fun to watch | 1 | 1 | A watcher can call which key leaves, but the replay gives the eviction no pause or movement of its own: the slots change and a short line appears. |
| 8 | Replay | 1 | 1 | Only Build Under Load, 14 of 114 stations, gets a tighter target on a second pass; everywhere else a new seed changes sizes and order. |
| | **Total** | **10** | **11 of 16** | Pass needs 13, no zero, and 2 on criterion 3. |

Changes that would raise the lowest scores:

1. **Name the key that must leave (3, 4).** For example: three slots; reads A, B, C, two more from A, B or C, then D; make B leave. AA, AC and CA pass, no pair with B passes, and a first-in-first-out cache passes none. Require in section 5 that every second step has a limit like this, where the obvious move fails, and have `generate` reject cases that break it.
2. **Give the replay a peak (7).** A key read again slides to the safe end, a full cache holds for a moment, then the leaving key drops out next to the key the player picked.
3. **Describe two shots and let the sign react (6).** In section 4, name the first screenshot (the 13-line map) and the payoff shot (the eviction), and light the station's ring on the sign as a winning replay ends.
4. **Ask for a new method on a second visit (8).** A reopened workshop station changes the limit (another key to push out, or one read fewer), not only the seed; also say where the pass count for "each time it is passed" comes from, since neither the save nor `generate(seed, tag)` carries it.
5. **Give the replay and the cause step a way to be built (5, 7).** `mark` as documented has no cache slots, replay or frames export, so ask for a contract amendment. The cause step needs `accepts(c)` and its own ask, strips and tray taken from the case. The 1:10 row is only an example, because Retry deals a generated case.

Verdict: revise

### Round 3

Scored afresh. The place criterion is judged inside the owner's limits. The walk of `lru-02` matches the key, and the example stations match `data/curriculum.json`.

| # | Criterion | Round 1 | Round 2 | Round 3 | Evidence |
|---|---|---|---|---|---|
| 1 | Experience target | 2 | 2 | 2 | "I was sure the oldest one goes. It stayed, because I had read it again" is a moment a player would retell. |
| 2 | Dynamics chain | 2 | 2 | 2 | Both targets have a cause and something to film: a wrong call then a different one, and parts added and removed before Run. |
| 3 | Real decisions | 1 | 1 | 1 | Call steps and one-step stations have one right answer, and in the quorum and timeout examples as written the largest allowed setting always wins. |
| 4 | Knowledge in the rules | 1 | 1 | 1 | The eviction goal now passes nothing in a first-in-first-out cache, but maxing the quorum or timeout wins without knowing the rule, and plain facts and fixed orders are quizzes or the procedure itself. |
| 5 | Feedback and first minute | 1 | 2 | 2 | The first move is one row of taps, and the replay shows the cause before any ruling words. |
| 6 | Place, cast and screenshot | 1 | 1 | 2 | Within the limits the station sign is the place, the ring in its band fills on a win, and the first screenshot and payoff shot are described. |
| 7 | Fun to watch | 1 | 1 | 2 | A watcher can call the key before Run, and the replay holds, then drops the leaving key beside the called one. |
| 8 | Replay | 1 | 1 | 1 | A revisit changes sizes and limits but the method that won still wins, and nothing asks the player back to a ticked station. |
| | **Total** | **10** | **11** | **13 of 16** | The total reaches 13 with no zero, but criterion 3 must score 2. |

Changes that would raise the lowest scores:

1. **Make "set it to the maximum" fail (3, 4).** Quorum, five nodes: the two counts add to at most 6 and reads work with two nodes down, so 2 and 4 or 3 and 3 pass and 4 and 4 does not. Timeouts: waiting calls hold a small worker pool, so the caller's whole limit runs it dry.
2. **Make one-step stations a judgement (3, 4).** Sort or order concrete situations, not the card's own words, with at least one where the tempting belief gives a different answer. At least 28 of the 114 goals are to order, sort, match, link or the like.
3. **Ask the reverse on a revisit (8).** For example "remove one read so that B stays", or the cheapest build that still passes at a higher load. `generate(seed, tag)` cannot tell a revisit from a retry, so lead A must pass that in.
4. **Close the cause step (3, 5).** Put the reads in a tray under the strip (`ordered`, `repeat`, `max: 2`), not in gaps inside it, and accept the single read A too, which also makes B leave. Both steps share one family view, so ask, strips, tray and `expect` come from the case, and `expect` holds a passing answer. Drop "One wrong turn strands you": `trace` is judged on Run.
5. **Ask for the amendment before the mock-up is promised as buildable (5, 7).** `replay(c)`, the cache slots that open from the card and a replay-finished signal (so the ruling waits) are not in `docs/template-views.md` or amendments 1 to 3. Without them criteria 5 and 7 would not hold in the build.

Verdict: revise

---

2026-12-24, added after approval: amendment 12 (owner decision) made it 120 stations; the text above still says 114.
