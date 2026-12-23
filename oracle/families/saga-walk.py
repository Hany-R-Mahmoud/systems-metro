"""Oracle for every call a saga coordinator makes, from rules K827, K828 and K829."""
import json
import sys


def solve(case):
    steps, pivot, fail = case["steps"], case["pivot"], case["fail"]
    past_pivot = pivot is not None and steps.index(fail["at"]) > steps.index(pivot)
    calls = []
    committed = []
    refusals = fail["tries"]
    position = 0
    while position < len(steps):
        step = steps[position]
        calls.append(step)
        if step == fail["at"]:
            if not past_pivot:
                calls += reversed(committed)  # the failed step rolls back by itself
                break
            if refusals > 0:
                refusals -= 1
                continue  # retried until it finishes
        committed.append(step)
        position += 1
    path = ["saga"]
    for call in calls:
        path += [call, "saga"]
    if pivot is None:
        rules = ["K827", "K828"]
    else:
        rules = ["K829"] if past_pivot else ["K829", "K828"]
    return {"id": case["id"], "answer": path, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "saga-walk", "answers": [solve(c) for c in cases]}))
