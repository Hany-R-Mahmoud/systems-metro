"""Oracle for the check at which an alert with a wait fires, from rule K1016."""
import json
import sys


def solve(case):
    limit, wait, readings = case["limit"], case["wait"], case["readings"]
    answer = []
    for i in range(wait, len(readings)):
        # above the limit at the first bad check and at every check for `wait` minutes after it
        if all(r > limit for r in readings[i - wait:i + 1]):
            answer = [f"m{i + 1}"]
            break
    return {"id": case["id"], "answer": answer, "rule": "K1016"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "alert-timer", "answers": [solve(c) for c in cases]}))
