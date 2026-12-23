# New replay drawings on a phone: part R1

Looked 2026-12-23 in the real game at 390x844 with `?seed=1&hook=1`. Replay stations L02-S08 and L03-S02, words station L02-S04. Looked only; nothing fixed. The page reported no errors.

L03-S02's cause step is its third step (`__sm.jump('L03-S02',2)`). L02-S08 and L02-S04 cause steps are the second.

Cases played: L02-S08 wrong `bucket-gate-cause-02` (size 4, refill 4), right `-seed-3256129858` (size 10, refill 1). L03-S02 wrong `weight-share-cause-01` (weights 4 and 4), right `-seed-2509343228` (1 and 2). L02-S04 `page-next-cause-04` (two new rows).

## 1. Before Run

| Station | Answer | Drawing above controls, all reachable, nothing cut or covered | Scroll |
| --- | --- | --- | --- |
| L02-S08 | wrong (first case) | yes | the board does not scroll |
| L02-S08 | right (retry case) | yes | the board does not scroll |
| L03-S02 | wrong (first case) | yes | the board does not scroll |
| L03-S02 | right (retry case) | yes: seen on the first case; the retry case was not looked at as a picture | the board does not scroll |

## 2. Replay and its end

| Station | Answer | Whole drawing in view, names, numbers and marks clear | Captions |
| --- | --- | --- | --- |
| L02-S08 | wrong | yes; badges and link labels do not collide | readable when paused with Step; up to two lines. Too short at its own speed (see faults) |
| L02-S08 | right | yes (end frame seen) | same |
| L03-S02 | wrong | yes; "n of 8" under each server is clear | readable with Step; one or two lines |
| L03-S02 | right | yes; "1 of 3" and "2 of 3" are clear | same |

## 3. Does the drawing show the reason

| Station | Answer | Shows it | Why, and numbers against the ruling |
| --- | --- | --- | --- |
| L02-S08 | wrong, 4 and 4 | yes | "+4 a second" and API "4, 8, 12, 16" passed for the swamping caller; end "Wrong: swamping caller passes 16, max 10". Ruling: "Bursts: 8 of 8 requests pass." "Swamping caller: 16 requests pass, at most 10." Agree. |
| L02-S08 | right, 10 and 1 | yes | End: "bursts 12/12", "size 10", "+1 a second", "15 swamping"; "Right: bursts pass; swamping caller passes 15, max 17". Ruling: 12 of 12, 15 at most 17. Agree. |
| L03-S02 | wrong, 4 and 4 | yes | Requests take turns and end "4 of 8" and "4 of 8" against the share cards 3/4 and 1/4; "Wrong: shares off, and total weight 8 is over 4". Ruling: "Total weight is 8, at most 4 allowed." "Server A gets 1/2 of requests; asked: 3/4." Agree. |
| L03-S02 | right, 1 and 2 | yes | "1 of 3" and "2 of 3" match 1/3 and 2/3; "Right: every share is met, total weight 3 of 3". Ruling agrees. |

## 4. After the ruling

| Station | Answer | Anything covered that is still needed |
| --- | --- | --- |
| L02-S08 | both | No. The ask and facts are scrolled out above; the ruling repeats the limit. The sheet's text fades at the bottom, so it shows there is more. The drawing is back to the plain one, with no numbers. |
| L03-S02 | both | No. The ask and share cards are scrolled out above; the wrong ruling repeats the asked share. The drawing is the plain one, with no counts. |

## Old confusing Lead D points

| Station | Old point | Now | Words on the screen |
| --- | --- | --- | --- |
| L02-S08 | No replay | fixed | replay with Step and Skip, ending "Wrong: swamping caller passes 16, max 10" |
| L02-S08 | Wrong ruling gives only the general rules | fixed | "Bursts: 8 of 8 requests pass." "Swamping caller: 16 requests pass, at most 10." |
| L03-S02 | No replay | fixed | "Request 4 goes to Server B", ending "Wrong: shares off, and total weight 8 is over 4" |
| L03-S02 | Wrong ruling gives only the general rule | fixed | "Total weight is 8, at most 4 allowed." "Server A gets 1/2 of requests; asked: 3/4." |
| L02-S04 | Wrong ruling does not say where row 56 ended up | better | "Page 2 does not miss row 56." "Page 2 shows rows 60, 58, 57." It still does not say where 56 is. |
| L02-S04 | "Skips" in the goal, the chip and "repeat or be missed" | fixed | Ask: "page 2 misses row 56". Chips: "Misses: page 2 starts below the row", "Offset: page 2 skips 3 rows". Ruling: "Page 2 does not miss row 56." |

## New faults

| Owner | Station | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| Lead B | L02-S08, L03-S02 (any replay) | At its own speed a frame lasts about 0.4 to 0.6 s, too short for these captions. The last frame lasts 0.8 s even after Step, then the ruling takes its place and it cannot be seen again. Times read from `src/play/replay.js`, not measured; the first replay was over before the next command ran. | all four played | confusing |
| Lead D | L02-S08 | The API badge "8 passed" drops to "4 passed" when the swamping caller's own run starts. Only the caption "Swamping caller, full bucket: 4 requests, 4 pass" says it is a new run. | `bucket-gate-cause-02` | small |
| Lead D | L02-S08 | End badge "16 swamping" (or "15 swamping") does not say that 16 passed; the caption does. | both cases | small |
| Lead D | L02-S08 | Captions say "Swamped, 2 s", the facts and ruling say "Swamping caller". | `bucket-gate-cause-02` | small |

## Not seen

- Desktop 1280x800, reduced motion, and Next after the ruling.
- L03-S02's right ruling was read as screen text, not as a picture.
- Not every replay frame was looked at as a picture: L02-S08 wrong frames 1, 2, 3, 5 and 7, right end frame; L03-S02 wrong frames 5 and 10, right first and end frames.
- A replay with both faults on L02-S08 (bursts refused and swamping caller over), and an L03-S02 case with three servers or more than 12 total weight.
- L02-S04's replay drawing was not judged (words station); one mid-motion picture only.
