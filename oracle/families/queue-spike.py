"""Oracle for a line that grows under uneven arrivals, from rules K702 and K703."""
import json
import sys


def solve(case):
    waiting, lost, line = 0, 0, []
    for arriving in case["arrivals"]:
        waiting += arriving
        waiting -= min(waiting, case["rate"])  # spare capacity is not saved up
        if case["limit"] is not None and waiting > case["limit"]:
            lost += waiting - case["limit"]
            waiting = case["limit"]
        line.append(waiting)
    answer = {"longest": max(line), "left": waiting}
    rules = ["K702"]
    if case["limit"] is not None:
        answer["lost"] = lost
        rules.append("K703")
    return {"id": case["id"], "answer": answer, "rules": rules, "line": line}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "queue-spike", "answers": [solve(c) for c in cases]}))
