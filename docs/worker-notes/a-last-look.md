# a-last-look: one look at `frozen-2`

**Nothing stops play.** One small fault (point 3, L01-S08). No page error, console error or failed request in the runs.

Run with Playwright and Chrome, 390x844 by touch unless a size is named. Stations were opened by address (`#L01-S10`). Replays were skipped, not looked at. No code, test or content changed. Stills 330 to 345 are in `systems-metro/production/evidence/greybox/`.

## 1. The six new stations

All six cards: as it should be. Readable, the picture is there (all six use the same rush-hour picture), no sideways scroll. The rest of the card text behind More was not opened.

All six: one build passed and one failed, as it should be. The failed build is the one the station opens with. The first sentence of the ruling's rules is the same for pass and fail.

| Station | First sentence, word for word (pass and fail) | Failed on | About what failed? |
|---|---|---|---|
| L01-S10 | On a new HTTPS connection, TCP takes one round trip, TLS 1.3 one and the page one. | Page time | yes |
| L02-S10 | A client that polls hears news at its next poll, so news can wait one whole interval. | News delay | yes |
| L08-S10 | The leader sends each batch to every follower: its messages per second are writes per second divided by batch size, times the followers. | Leader messages | yes |
| L10-S09 | Sampling at one fixed random rate, without looking at the outcome, keeps about that share of each kind of trace, rare slow ones too. | Rare slow traces kept | yes |
| L11-S10 | Work per second is jobs arriving each second times the time each takes, added over the kinds of job. | Server work | yes |
| L12-S09 | Requests in progress average arrivals per second times the seconds each takes. | Places for orders | yes |

L12-S09 at 1280x800, pass and fail: as it should be. Every row is in sight, same first sentence.

Rows under the ruling on a phone: the board above **scrolls by finger**, and every row comes into view with the ruling still open. Retry is not needed. A shade at the board's lower edge shows there is more. This covers the Cost row on L01-S10, L02-S10, L08-S10, L10-S09 and L11-S10, and the failed row on L10-S09. L12-S09 hides nothing. Does not stop play.

## 2. Phone rulings

All as it should be: Retry or Next beside the verdict, no conductor picture, the sentence on what was wrong whole without scrolling, the last line reached by touch.

| Ruling | Sentence on what was wrong | Whole lines shown, of all |
|---|---|---|
| L04-S05 right | none | 8 of 8 |
| L04-S05 wrong | You missed 1 and picked 1 that does not belong. | 9 of 10 |
| L04-S09, four failed checks | four sentences, all whole | 9 of 27 |
| L10-S02 wrong | One of the three numbers is wrong. | 9 of 19 |

Seen, not asked: on L10-S02 only p50 was wrong, and the first rule sentence shown is about the average ("The average of a set of response times is their total divided by how many there are."). The board marks p50 and shows the right value. Does not stop play.

## 3. The six fixes

1. L01-S08 half way: all three bins show and "More below" is on no card. **Fault, does not stop play:** the lower edge of the third bin (Long polling), with the lower edge of the Oven timer card, is under the card tray by 6 to 10 px before the first move and after 1, 2 and 3 cards. No sign says so. A short scroll shows it. Files: `systems-metro/game/src/play/play.css` (the tray that sticks over the board), sized from `drag.js`; cause not traced. Stills 339, 340.
2. L04-S05 before the first move: as it should be. The tray is low.
3. L01-S01, a tap on a box that isn't linked: as it should be. "The request can't go from Your device to Root server." shows and is gone after the next step.
4. Card of L01-S03: as it should be. SYN, SYN-ACK and ACK each sit on their own arrow.
5. L01-S06: as it should be. The cards `logo`, `app`, `style` are all 13 px; the "Sent, in order" strip has one size of its own.
6. The ruling: point 2.

## 4. Line 13, one failed build each

| Station | First sentence | About what failed? |
|---|---|---|
| L13-S01 (Load on one copy) | Every copy of a database applies every write; reads are split between copies. | yes |
| L13-S07 (Every prefix answered) | The index is split by prefix, so each request goes to one shard. | on the subject; the second sentence is the one that says what failed |

## 5. Map and line view

As it should be.

1. Map at 390x844 and 1280x800: 120 station rings. L01, L02, L08 and L11 have 10; L03, L04, L05, L06, L07, L09, L10 and L12 have 9; L13 has 8. All 13 names whole. No ring touches another line's ring or lies on a name.
2. Line view of L01 at 390x844: all ten stations on one screen.
