"""Oracle for vector-order-cause, from rules K807 to K809 (and K803, which they match).

One event happened before another when a chain of process steps and messages leads to it. The new
message goes to another gauge at a later tick, no event sends or receives two messages, and the
events named in the goal cannot take it.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys

BELIEF = "A message passes on only what its sender did itself, not what the sender had heard."


def parts(case):
    events = {e["id"]: (e["at"][1], e["at"][0]) for e in case["events"]}
    sent = [(m["from"], m["to"]) for m in case["messages"]]
    busy = {x for pair in sent for x in pair}
    return events, sent, busy


def open_events(case):
    events, _, busy = parts(case)
    named = set(case["goal"]["order"]) | {case["goal"]["apart"]}
    return [e for e in events if e not in busy and e not in named]


def allowed(case):
    events, _, _ = parts(case)
    free = open_events(case)
    return [(s, r) for s in free for r in free if events[s][0] != events[r][0] and events[s][1] < events[r][1]]


def goal_met(case, happened_before):
    a, b = case["goal"]["order"]
    c = case["goal"]["apart"]
    tied = lambda x, y: happened_before(x, y) or happened_before(y, x)
    return tied(a, b) and not tied(c, a) and not tied(c, b)


def chain(events, messages):
    def happened_before(x, y):
        seen, todo = set(), [x]
        while todo:
            e = todo.pop()
            row, tick = events[e]
            after = [o for o, (r, t) in events.items() if r == row and t > tick]
            after += [to for frm, to in messages if frm == e]
            for o in after:
                if o not in seen:
                    seen.add(o)
                    todo.append(o)
        return y in seen

    return happened_before


def one_hop(events, messages):
    """The belief: a message tells only of the sender's own gauge."""
    def happened_before(x, y):
        (xr, xt), (yr, yt) = events[x], events[y]
        if xr == yr:
            return xt < yt
        return any(events[s][0] == xr and events[r][0] == yr and events[s][1] >= xt and events[r][1] <= yt
                   for s, r in messages)

    return happened_before


def right(case, answer):
    if not isinstance(answer, list) or len(answer) != 1 or not isinstance(answer[0], list) or len(answer[0]) != 2:
        return False
    message = tuple(answer[0])
    if message not in allowed(case):
        return False
    events, sent, _ = parts(case)
    return goal_met(case, chain(events, sent + [message]))


def key_of(case):
    events, sent, _ = parts(case)
    options = allowed(case)
    accepts = [[list(m)] for m in options if right(case, [list(m)])]
    wrong = [m for m in options if goal_met(case, one_hop(events, sent + [m])) and not right(case, [list(m)])]
    free = sorted(open_events(case), key=lambda e: (events[e][1], events[e][0]))
    longest = [free[0], [e for e in free if events[e][0] != events[free[0]][0]][-1]]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": [list(wrong[0])]},
        "extremes": [[], [longest]],
        "rule": "K807",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "vector-order-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
