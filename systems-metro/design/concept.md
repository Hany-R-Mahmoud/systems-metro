# Systems Metro: concept

For the owner to confirm: the world (a metro map), the working title and how the card sits in a station.

## 1. Title, premise, hook

**Working title:** Systems Metro.

**Premise.** Every app is a network that requests travel through. Here that network is a metro map: 13 lines, 114 stations, ordered along the path of a request. Each station is one thing that can happen on the way. You read a short sign, then you work on the diagram yourself: place a part, move a request, or build a system that has to hold under load.

**Hook.** "You call what the system will do, then the board runs and shows you."

**One surprising rule** (station L04-S05): just reading something keeps it. A full cache can throw out a newer key and keep an older one, because the older one was read again.

**The big moment.** The player presses Run and the requests enter the cache one at a time. A key is read again and becomes the safest one; a new key arrives and pushes out another. A person watching can pick the key they think will leave, and see it happen or not.

**Who the player is.** An engineer keeping a network in working order. Verbs: place, connect, sort, mark, order, set, trace, build. At stake on each attempt: whether the call was right. Over time: the map you have finished.

**Experience targets.** Each is a moment a player would retell.

| Target | Moment | How it comes about | What you would see on a recording |
|---|---|---|---|
| Discovery (main) | "I was sure the oldest one goes. It stayed, because I had read it again." | The player commits to an answer before the rule is played out | A wrong call, a look at the replay, a different call on the next case |
| Challenge (second) | "I got under budget without dropping the availability target." | Parts cost money and every target must hold at once | Parts added, readouts checked, a part removed, then Run |

## 2. The card in a station

The card is the station's own sign, not a page about the station. It has the line's colour band, the line number, the station name and the station's ring. The diagram is drawn with the same pieces the board uses.

**On screen:** Back and Map, the sign, 3 to 6 short points, the diagram, Sources, Start. Sources opens a panel of links that open in a new tab.

**Handover.** Start folds the points away. The diagram's cache stays where it is, grows and opens into its slots: the board for this station. With reduced motion the board simply replaces the card.

390×844:

```
[Back]                      [Map]
=== 4  Cache Line ===============
( ) Eviction: least recently used
- A cache holds only a few keys.
- Every read counts as a use.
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
+--------------------------+  +------------------------------+
| - A cache holds only a   |  |                              |
|   few keys.              |  |  [App] -> [Cache] -> [Data]  |
| - Every read counts as   |  |                              |
|   a use.                 |  |                              |
| - When full, the key     |  |                              |
|   unused longest leaves. |  |                              |
| [Sources]                |  |                    [ Start ] |
+--------------------------+  +------------------------------+
```

Neither screen scrolls. On a phone, if the points don't fit at normal text size, they split into two halves with a "More" control; the diagram stays put.

## 3. From the map into play

Title, Start, map. The map shows all 13 lines with number and name, and 114 rings without station names. Every line is open; a quiet hint suggests line 1. Tapping a line opens it large, with each station's name, state and kind of play. Tapping a station opens its card.

| Finished | What changes |
|---|---|
| Card opened | The station's ring gets a dot |
| A station | The ring fills and gets a tick |
| A line | The line-complete card with the Conductor, an achievement, then one train runs the line on the map |
| All 13 lines | Every ring is ticked and trains run all lines together, once |

With reduced motion, trains are drawn standing at the end of their lines.

## 4. The first two minutes

The first case must contain a re-read, so that the surprising rule can bite. This walk uses `lru-02`: two slots; reads A, B, A, C.

| Time | Screen | Hands | What happens |
|---|---|---|---|
| 0:00 | Title: framed picture (grey until the image exists), name, Start | Tap Start | The map draws |
| 0:10 | Map: 13 lines, hint "Suggested: start with line 1" | Tap the yellow line 4 (the hint doesn't lock it) | The Cache Line opens |
| 0:20 | Line view | Tap station L04-S05 | The card appears |
| 0:25 | Card | Read the points; tap Start | The points fold away; the cache opens into two slots |
| 0:45 | Board: four requests waiting in a row (A, B, A, C), two empty slots, keys A, B, C | Tap the keys that will still be in the cache at the end, the next to leave first | Each tapped key takes a place, numbered 1, 2; tap again to take it back |
| 1:05 | Wrong attempt: B then C | Tap Run | The requests enter one by one. A is read a second time and moves to the safe end. C arrives and B is pushed out |
| 1:20 | Ruling | Read, then tap Retry | "Least recently used: the key unused the longest leaves, and a read counts as a use. This game models exact LRU." Source: Redis documentation, Key eviction. Result: A then C |
| 1:30 | New seed, for example three slots; reads A, B, C, A, D | Tap C, A, D; tap Run | The replay shows B leaving; the call holds |
| 1:55 | Done | Tap Next | The ruling closes and the station ring fills with a tick |

There is no fail state. A wrong attempt costs nothing but the next try.

## 5. The three kinds of play

**Diagram Workshop: fixing a drawing with your hands.** Example, L04-S01 "Where caches sit": a path from client to data store has empty slots. Drag cache pieces into them. The feeling is a puzzle that clicks into place, and the ruling says why a slot was wrong.

**Request Journey: you are the request.** Example, L01-S03 "TCP handshake and close": move the messages that open and close a connection into the order they happen, between two machines. The feeling is walking a route where one wrong turn strands you.

**Build Under Load: a trade with no free option.** Example, L04-S09 "Rush hour: offload the database": add a cache and database nodes and watch load, latency, cost and availability change against the targets, then press Run. The feeling is getting everything to hold at once. It is marked "Simplified model".

In all three the player moves things on the board. Nobody picks an answer from a row of worded buttons.

## 6. Why play again, and what stays quiet

- A finished station reopens its card and deals a new case: do you still know it?
- The same rule turns up again further along the map, in a different setting.
- A Build Under Load station has more than one passing build, so you can try a cheaper or sturdier one.
- Ticking every ring and finishing every line.

No lives, no timers, no points, no leaderboard, no daily streak. The Run replay and the finished line are the rewards.

## 7. The Conductor

- **Title:** greets the player from the framed picture.
- **Line complete:** appears on the line-complete card.
- **Mascot:** only once the owner's reference image arrives.

Until an image exists its place is a plain grey rectangle. The Conductor never sits behind play and never hints during an attempt.

## 8. Risks and design answers

| Risk | Design answer |
|---|---|
| Long lists on a phone | One line per screen, never the whole network as a list. Card points stay short and split in two halves if needed. Rows of steps or keys in a challenge wrap and stay short enough to fit without page scroll. Sources, Credits and progress scroll inside their own panel |
| 114 names on one map | The map carries line names and rings only. Station names live in the line view |
| The card reads like a lesson | It is a station sign: a few short points, a diagram that turns into the board, one Start. The rule is proved on the board, not explained at length |
| Repeated challenges feel the same | Each retry has a new seed that changes sizes and order, so the old answer doesn't carry over. Families are reused only where the rule is the same, and the three kinds of play take turns along a line |
| Guessing instead of thinking | The answer is several taps in order, a wrong call is replayed step by step, and a retry deals a new case |
| The player works the rule by rote | The player commits to the end result; the game plays the steps only afterwards, and never marks the next move |
| Colour or motion not seen | Lines always show their number, station states differ by shape, and every replay has a still form |
| Keyboard play | Every piece, key and station can be reached and used by keyboard, with a visible focus |

## Scores
