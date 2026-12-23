"""Oracle for scale-count-cause, from K10, K1022 and K1024.

K10: machines needed are the load divided by one machine's capacity, rounded up,
so the target settles load / target machines. K1024: new machines serve nothing
until ready, so those alone must cover the jump. K1022: the autoscaler then wants
machines x reading / target, rounded up, or keeps the count when the reading is
within a tenth of the target. That count must not pass the limit.
The dial runs from 10 to the capacity in steps of 5.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A high target wastes less, so each machine can be aimed at nearly full."
RULES = ["K10", "K1022", "K1024"]


def dial(case):
    return range(10, case["capacity"] + 1, 5)


def right(case, answer):
    target = answer.get("target") if isinstance(answer, dict) else None
    if type(target) is not int or target not in dial(case):
        return False
    running = -(-case["load"] // target)
    aimed = running * target
    wanted = running if 10 * abs(case["jump"] - aimed) <= aimed else -(-case["jump"] // target)
    return running * case["capacity"] >= case["jump"] and wanted <= case["max"]


def key_of(case):
    accepts = [{"target": t} for t in dial(case) if right(case, {"target": t})]
    near_full = max(t for t in dial(case) if 10 * t <= 9 * case["capacity"])
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"target": near_full}},
        "extremes": [{"target": 10}, {"target": case["capacity"]}],
        "rules": RULES,
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "scale-count-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
