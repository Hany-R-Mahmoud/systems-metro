"""Oracle for pool-size-cause, from rules K915, K916 and K917.

A pool holds a steady load when its slots cover the calls busy at once, spare included, so that no
call is refused. Each kind has its own pool, so only its own slots count for it.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from fractions import Fraction

BELIEF = "The slow dependency should get enough slots to keep up even on its slow day."


def busy(case, rate, ms):
    return Fraction(rate) * Fraction(ms, 1000) * Fraction(100 + case["spare"], 100)


def holds(case, kind, slots):
    return slots >= busy(case, case[kind]["rate"], case[kind]["ms"])


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    pay, search = answer.get("pay"), answer.get("search")
    if any(type(x) is not int or not 0 <= x <= case["total"] for x in (pay, search)):
        return False
    return holds(case, "pay", pay) and holds(case, "search", search) and pay + search <= case["total"]


def key_of(case):
    total = case["total"]
    accepts = [{"pay": p, "search": s} for p in range(total + 1) for s in range(total + 1)
               if right(case, {"pay": p, "search": s})]
    slow = busy(case, case["pay"]["rate"], case["pay"]["slowMs"])
    wanted = next(n for n in range(total + 1) if n >= slow or n == total)
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"pay": wanted, "search": total - wanted}},
        "extremes": [{"pay": 0, "search": 0}, {"pay": total, "search": total}],
        "rule": "K917",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "pool-size-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
