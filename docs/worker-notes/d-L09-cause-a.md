# d-L09-cause-a

## Done

- `timeout-cut-cause` (L09-S02, K904 to K906): 8 cases.
- `backoff-times-cause` (L09-S03, after both call steps, K907 and K910): 7 cases.
- `breaker-state-cause` (L09-S04, K911 and K912): 7 cases.
- Each has an oracle, keys, `solve.js` with `replay`, view, hand-written answers and its station step.
- `judge` also returns `notes`: two short sentences with what the answer caused against what was asked. An unreadable or missing answer returns no `notes` field.

## Right answers per case

- Timeout: 1 to 38 of 296. Backoff: 1 to 17 of 88. Breaker: 1 to 3 of 10.

## Simplifications stated on the boards

- Timeout: a reply at the limit counts; at the same moment the old call gives up before a new one starts; a waiting call holds one thread; times are measured at the caller.
- Backoff: first try at 0 s, a failure is instant; the service works from the outage's end second; a good try on the deadline counts; the try limit includes the first try; no jitter.
- Breaker: windows count from 0 s; good calls do not lower the count; blip and outage each start closed with count 0. No failure lands on a reset.

## Choices to review

- Timeout, changed from the design: "free the caller within N ms" made the dial value N right in every case. The hang limit is now "at most N threads wait at once, a new call every G ms".
- Backoff: the dial is "Tries allowed" (the setting), so a setting above the limit is wrong even if an early try gets through.
- Backoff: the first-wait dial starts at 0, since 1 can be a right answer.

## Fixed formulas that remain

- Timeout: the lowest right value is the slowest call that must be kept, the highest is threads times G.
- Backoff: setting the tries to the limit is always part of a right answer; the first wait still depends on the case.
- Breaker: "the blip's most failures in one window, plus 1" is right in every case. Any goal with a lower and an upper bound has this.

## Not checked

- The boards and replays in a browser.
