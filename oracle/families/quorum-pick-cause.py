"""Oracle for quorum-pick-cause, from K619, K620 and K621.

K619: a write succeeds once W copies reply, a read once R reply; N counts every
copy that should hold the data, up or not. K620: R + W > N makes a read and the
write share a copy. K621: an operation waits for the R-th or W-th fastest reply.
The case states that any `down` copies may be down, not always the same ones, and
that the waiting of all reads and writes, one after another, is counted with the
worst copies down.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys
from itertools import combinations

BELIEF = "With copies down, R and W only need to add up to more than the copies still up."


def waiting(case, r, w):
    """Worst waiting over every choice of down copies; None if some choice stops an operation."""
    slowest_read = slowest_write = 0
    for down in combinations(range(len(case["copies"])), case["down"]):
        up = sorted(t for i, t in enumerate(case["copies"]) if i not in down)
        if r > len(up) or w > len(up):
            return None
        slowest_read = max(slowest_read, up[r - 1])
        slowest_write = max(slowest_write, up[w - 1])
    return case["reads"] * slowest_read + case["writes"] * slowest_write


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    r, w, n = answer.get("r"), answer.get("w"), len(case["copies"])
    if type(r) is not int or type(w) is not int or not (1 <= r <= n and 1 <= w <= n) or r + w <= n:
        return False
    total = waiting(case, r, w)
    return total is not None and total <= case["maxWait"]


def key_of(case):
    n = len(case["copies"])
    up = n - case["down"]
    accepts = [{"r": r, "w": w} for r in range(1, n + 1) for w in range(1, n + 1) if right(case, {"r": r, "w": w})]
    believed = min(range(1, up + 1), key=lambda r: (waiting(case, r, up + 1 - r), r))
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"r": believed, "w": up + 1 - believed}},
        "extremes": [{"r": 1, "w": 1}, {"r": n, "w": n}],
        "rules": ["K619", "K620", "K621"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "quorum-pick-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
