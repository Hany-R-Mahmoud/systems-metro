"""Oracle for bucket-gate-cause, from rules K225 and K226: a bucket that starts full, is topped up at
each whole second up to its size, and takes one token for each request that passes.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys

BELIEF = "The refill a second has to be as big as the burst, or the burst is refused."
SIZES = range(1, 11)
REFILLS = range(1, 9)


def passed(size, refill, arrivals):
    """arrivals: how many requests come in each second, from second 0."""
    tokens, through = size, []
    for second, count in enumerate(arrivals):
        if second:
            tokens = min(size, tokens + refill)
        got = 0
        for _ in range(count):
            if tokens:
                tokens -= 1
                got += 1
        through.append(got)
    return through


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    size, refill = answer.get("size"), answer.get("refill")
    if not (type(size) is int and type(refill) is int and size in SIZES and refill in REFILLS):
        return False
    burst, gap = case["burst"], case["gap"]
    bursts = [burst] + [0] * (gap - 1) + [burst]
    return (
        sum(passed(size, refill, bursts)) == 2 * burst
        and sum(passed(size, refill, [case["flood"]] * case["seconds"])) <= case["most"]
    )


def key_of(case):
    accepts = [{"size": s, "refill": r} for s in SIZES for r in REFILLS if right(case, {"size": s, "refill": r})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"size": case["burst"], "refill": case["burst"]}},
        "extremes": [{"size": 1, "refill": 1}, {"size": 10, "refill": 8}],
        "rules": ["K225", "K226"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "bucket-gate-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
