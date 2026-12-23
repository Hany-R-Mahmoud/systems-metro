# Facts check, line L08 (Coordination Line)

Result: 29 rules. 26 OK, 1 WRONG (K823), 2 UNSUPPORTED (K820, K822, both in part), 0 SECTION. Every cited heading is on its page.
Also: 1 wrong card point (S03), 1 case with impossible data (`vector-order-05`), 1 board fact that gives an answer away (`fence-check`).

Method: at least two cases for each of the 15 families, worked from the rule text first; all match `expected.json`. Board labels of 147 items compared with the case data by script: no swapped number or name. All 11 sources opened today with Keenable.

## Problems to fix, most serious first

1. **L08-S03 card point 5 is wrong.** "Otherwise, if they differ, the two are concurrent" follows "A happened before B exactly when...", so it also calls "B before A" concurrent.
   Fix: `A happened before B exactly when A's vector comes before B's. If neither vector comes before the other and they differ, the two are concurrent.` (143)
2. **`vector-order-05`, P1 and P5 use `0,0,0` as the vector of an event.** By K807 every event adds 1 to its own count, so no event has all zeros.
   Fix in `cases.json` (pairs and tiles), answers stay `a-first`: P1 `[0,0,1]` and `[0,0,2]`; P5 `[1,0,0]` and `[2,0,0]`. `generate` in `solve.js` can also draw an all-zero vector (rarely): if every count of the lower vector is 0, add 1 to the same place in both.
3. **`fence-check` fact "An equal number: is not old"** gives away the boundary (`fence-check-03` and replays). Card point 5 ("refuses a number older than the newest it has seen") is enough to solve it.
   Fix: remove that fact from `family.json`. K823 still says it in the ruling.
4. **K823**: "A number is only outdated there once a newer one has reached it" is given as a general fact. Section 2.4 also lets a server check against the lock service's own record, with no newer write. See table.
5. **K820**: the cited section says nothing about renewing. See table.
6. **K822**: the cited section says nothing about sending the number or the name "fencing token". See table.
7. **L08-S08, `commit-paths`: the player lacks a rule.** The answer `Says no`, then `Aborts`, needs "a participant that cannot commit says no". No rule or card point says it, and Gray and Lamport 3.1 has no "no" message.
   Fix: add rule `K830`, "Asked to prepare, a participant answers that it is prepared, or, if it cannot commit, votes no and aborts.", new source `https://learn.microsoft.com/en-us/dotnet/framework/data/transactions/committing-a-transaction-in-single-phase-and-multi-phase` (opened today), section `Prepare phase (Phase 1)`. Add K830 to the S08 card and the family, and card point: `A participant asked to prepare says no if it cannot commit, and then aborts.` (76)
8. **L08-S05 card point 3 lacks what "matching" means**, which `log-repair` needs (same slot and same term; K815 has it).
   Fix: `With new entries the leader names the slot and term of the entry just before them. A follower without that entry refuses.` (121)
9. **L08-S02 card point 1** (a cause gets a smaller number) is backed by K806, which is not in `card.rules`. Fix: add `"K806"`.
10. **`election-order` game facts are never marked as simplified in the ruling.** K810 to K813 are all `exact`, so "Messages arrive at once" and "Each timer runs out only once" never show "Simplified model". A real node restarts its timer when it gives a vote, and a failed candidate tries again (raft.pdf, Figure 2 and `5.2 Leader election`).
    Fix: K810 `boundary: simplified`, add `In the game messages arrive at once and each node's timer runs out only once.`
11. Minor: **L08-S07 card point 1** promises one client at a time, which K821 denies for a lease alone.
    Fix: `A lock with a lease is meant to let one client at a time use something, and frees itself if that client goes quiet.` (115)

## Rules

| id | verdict | evidence | exact fix |
|---|---|---|---|
| K801 | OK | "External consistency": a lagging local clock can give a later transaction an earlier stamp. | none |
| K802 | OK | "3 TrueTime": a reading is an interval that holds the true time. The rule for two events follows from it; the section does not spell it out. | none |
| K803 | OK | "The Partial Ordering": same process, send and receive, chains, else concurrent. | none |
| K804 | OK | "Logical Clocks": count up between events; a receive goes past both its own number and the message's. | none |
| K805 | OK | "Ordering the Events Totally": sort by stamp, ties by any fixed order of processes. | none |
| K806 | OK | "Logical Clocks": causes get smaller numbers; the reverse cannot be expected. | none |
| K807 | OK | "7 Vector time": tick own count, send the vector, take the larger place by place. | none |
| K808 | OK | "7 Vector time", Definition 4. | none |
| K809 | OK | "8 The structure of vector time", Theorem 10. | none |
| K810 | OK | "5.2 Leader election". See problem 10 on the two game facts. | see problem 10 |
| K811 | OK | "5.2": one vote per term, majority of the full cluster. | none |
| K812 | OK | "5.4.1": later last term wins, then length; a voter refuses only a log behind its own. | none |
| K813 | OK | "5.1 Raft basics": terms only rise, stale leader steps down, old requests refused. | none |
| K814 | OK | "5.3 Log replication": committed on a majority in the creator's term, then applied and answered. | none |
| K815 | OK | "5.3": position and term of the preceding entry, else refuse. | none |
| K816 | OK | "5.3": back one per rejection, then delete what follows the match and append. | none |
| K817 | OK | "Why an odd number of cluster members?" gives n/2+1. The rounding down shows in the table under "What is failure tolerance?". | none |
| K818 | OK | "What is failure tolerance?": the cluster runs only while a majority can form. | none |
| K819 | OK | "8 Client interaction": a leader may not know it has been replaced. "Cannot commit" is not in this section; it follows from K814 (in `dependsOn`). | none |
| K820 | UNSUPPORTED | The section has grant, time limit and revoke. It has no renewal. | New source `etcd-api`, `https://etcd.io/docs/v3.5/learning/api/` (opened today), section `Lease API`: grant with a time limit, expiry without a keep-alive inside it, keys removed. |
| K821 | OK | "Notes on the usage of lock and lease": two clocks, holder may think it still owns, a lease alone does not exclude. | none |
| K822 | UNSUPPORTED | 2.3 backs only "the number goes up when a free lock is taken". Sending it is in 2.4. Chubby never says "fencing token". | Statement: `Each time a free lock is taken, its generation number goes up. The game raises it by exactly 1.` Move the sending to K823. If the name is wanted, add to K821 (its section names it): `A number check that closes this gap is often called a fencing token.` |
| K823 | WRONG | 2.4: the server may check a sequencer against its lock-service cache, or against the newest it has observed. "Only once a newer one has reached it" is true for the second way alone. | Statement: `The holder sends that number with its requests, and the server being written to can refuse one older than the newest it has seen. The game's store learns numbers only from writes, so an old one is refused only after a newer one has reached it. It accepts an equal or newer number and remembers it.` |
| K824 | OK | "3.1 The Protocol": commit only after Prepared from every participant. | none |
| K825 | OK | "3.1": abort alone while still working; coordinator may abort, also on timeout, and tells all. | none (see problem 7) |
| K826 | OK | "3.3": a failed coordinator leaves prepared participants blocked. | none |
| K827 | OK | "1. INTRODUCTION": separate real transactions, each with a compensating one. | none |
| K828 | OK | "4. BACKWARD RECOVERY": the running step is rolled back, then earlier ones compensated newest first. "Other orders" is not in section 4; it is in "8. PARALLEL SAGAS" and in Azure's Compensating Transaction pattern, "Solution" (opened today). | none |
| K829 | OK | "Key concepts in the Saga pattern": point of no return, later steps retried. | none |

## Game simplifications

| Fact | Marked | Clear | Against the source |
|---|---|---|---|
| Fixed clock error (K801) | yes, ruling | yes, board shows each error | no |
| Steps of 1 (K804) | yes, board and ruling | yes | no |
| Messages at once, each timer once (`election-order`) | board only, see problem 10 | yes | Leaves out the timer restart. No hand case changes: no node gives a vote and stands later. The generator's rising logs give the same. |
| One slot back per try (K816) | yes | yes | no |
| Clocks agree (K820) | yes, board | yes | no |
| Number up by exactly 1 (K822) | yes, ruling | yes | no |
| Equal number is not old (K823) | yes | yes, but gives the boundary away | no |
| No peer talk; free to abort alone, it does (K826) | yes, board | yes | no |
| Undoing runs newest first (K828) | yes, board and ruling | yes | no |

## Giveaways, start position, relay

- Only giveaway found: the `fence-check` fact (problem 3). Asks, labels, diagrams and the other card points state rules only.
- `trace` (`log-commit`, `saga-walk`): no hand case has "stay at the start" as its right answer.
- `vector-stamp` level 1 relay: solvable. The first send's vector is given, the strip lists Q's send as an event, and every event adds 1. Small point: the ask says "each of the two events" while four are listed; the dial names settle it.

## Station titles and goals

Fix in `content/lines/L08/titles.json`:

1. **L08-S01** goal says wall-clock time "can't order" events, but `clock-interval` orders some. Use: `See why wall-clock stamps can misorder events on different machines.`
2. **L08-S06** goal "keep two leaders from both acting": by K819 the old leader may still act. Use: `Count the votes that keep two leaders from both committing.`
3. **L08-S09** goal "Undo finished steps in order when a later step fails": after the point of no return a later step is retried. Use: `Choose between undoing and retrying when a step fails.`

L08-S07 is already fixed by `titles.json`; keep it (the `data/curriculum.json` goal says the lock expiry is why the write is rejected).
