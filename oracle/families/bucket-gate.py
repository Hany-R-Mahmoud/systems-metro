"""Oracle for a token bucket refilled on whole seconds, from rules K225 and K226."""
import json
import sys


def solve(case):
    tokens = case["capacity"]  # full at second 0
    now = 0
    verdicts = {}
    left = []
    for number, at in enumerate(case["times"], 1):
        while now < at:
            now += 1
            tokens = min(case["capacity"], tokens + case["refill"])  # the extra is discarded
        if tokens:
            tokens -= 1
            verdicts[f"r{number}"] = "pass"
        else:  # a refused request takes nothing
            verdicts[f"r{number}"] = "no"
        left.append(tokens)
    return {"id": case["id"], "answer": verdicts, "rules": ["K225", "K226"], "tokensLeft": left}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "bucket-gate", "answers": [solve(c) for c in cases]}))
