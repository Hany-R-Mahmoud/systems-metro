"""Oracle for weight-share-cause, from rule K305: a server's share is its weight divided by the
sum of all weights, and a server with weight 0 gets none.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from fractions import Fraction
from itertools import product

BELIEF = "A server's weight is the bottom number of its share."


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    weights = [answer.get(server["id"]) for server in case["servers"]]
    if not all(type(w) is int and 0 <= w <= case["limit"] for w in weights):
        return False
    total = sum(weights)
    return 0 < total <= case["limit"] and all(
        Fraction(w, total) == Fraction(server["share"]) for w, server in zip(weights, case["servers"]))


def key_of(case):
    ids = [server["id"] for server in case["servers"]]
    limit = case["limit"]
    accepts = [dict(zip(ids, w)) for w in product(range(limit + 1), repeat=len(ids)) if right(case, dict(zip(ids, w)))]
    shares = [Fraction(server["share"]) for server in case["servers"]]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {i: s.denominator if s else 0 for i, s in zip(ids, shares)}},
        "extremes": [dict.fromkeys(ids, 0), dict.fromkeys(ids, limit)],
        "rule": "K305",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "weight-share-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
