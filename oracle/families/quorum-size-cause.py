"""Oracle for quorum-size-cause, from rules K811 and K817.

A machine gives one vote a term and a stopped machine gives none. So two candidates can both lead
when the cluster holds two separate groups of the needed size.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys

BELIEF = "Half of the machines is enough votes to make a leader."


def survives(case, n, votes):
    racks = case["racks"]
    for gone in range(racks or 1):
        up = [m for m in range(n) if not racks or m % racks != gone]
        if len(up) - case["extra"] < votes:
            return False
    return True


def one_leader(n, votes):
    return n < votes + votes


def meets(case, n, votes):
    return survives(case, n, votes) and one_leader(n, votes)


def fewest(case):
    top = case["limits"]["machines"]
    return min(n for n in range(1, top + 1) if any(meets(case, n, v) for v in range(1, top + 1)))


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    n, votes = answer.get("machines"), answer.get("votes")
    top = case["limits"]["machines"]
    if any(type(x) is not int or not 1 <= x <= top for x in (n, votes)):
        return False
    return meets(case, n, votes) and n == fewest(case)


def key_of(case):
    top = case["limits"]["machines"]
    n = fewest(case)
    accepts = [{"machines": n, "votes": v} for v in range(1, top + 1) if meets(case, n, v)]
    half = next(m for m in range(2, top + 1, 2) if survives(case, m, m // 2))
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"machines": half, "votes": half // 2}},
        "extremes": [{"machines": 1, "votes": 1}, {"machines": top, "votes": top}],
        "rule": "K817",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "quorum-size-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
