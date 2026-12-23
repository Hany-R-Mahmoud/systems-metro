"""Oracle for availability-cause, from rules K7, K8, K923 and K928.

A stage is down only when all its copies are down (independent failures), the system is up only when
every stage is up, and the cost is copies times price over all stages.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from fractions import Fraction
from itertools import product

BELIEF = "The weakest stage sets the availability, so only that stage needs copies."
MOST = 4


def up(case, copies):
    total = Fraction(1)
    for stage, n in zip(case["stages"], copies):
        down = 1 - Fraction(stage["availability"])
        all_down = Fraction(1)
        for _ in range(n):
            all_down *= down
        total *= 1 - all_down
    return total


def spent(case, copies):
    return sum(stage["price"] * n for stage, n in zip(case["stages"], copies))


def meets(case, copies):
    return up(case, copies) >= Fraction(case["target"]) and spent(case, copies) <= case["budget"]


def names(copies):
    return {f"s{i}": n for i, n in enumerate(copies, 1)}


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    copies = [answer.get(f"s{i}") for i in range(1, len(case["stages"]) + 1)]
    if any(type(n) is not int or not 0 <= n <= MOST for n in copies):
        return False
    return meets(case, copies)


def key_of(case):
    size = len(case["stages"])
    accepts = [names(c) for c in product(range(MOST + 1), repeat=size) if meets(case, c)]
    weakest = min(range(size), key=lambda i: Fraction(case["stages"][i]["availability"]))
    belief = [1] * size
    belief[weakest] = max(n for n in range(MOST + 1)
                          if spent(case, belief[:weakest] + [n] + belief[weakest + 1:]) <= case["budget"])
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": names(belief)},
        "extremes": [names([0] * size), names([MOST] * size)],
        "rule": "K7",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "availability-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
