"""Oracle for the steps of an outbox write and relay, from rules K723, K724 and K725."""
import json
import sys


def solve(case):
    steps = ["write-order", "write-event"]
    result = {"id": case["id"], "answer": steps, "rules": ["K723", "K724", "K725"]}
    if case["app"] == "before-commit":
        return result  # neither row is kept, so the relay has nothing to read
    steps.append("commit")
    faults = {name: case[name] for name in ("readStops", "refused", "sendStops")}
    row = True
    while row:  # the row stays until the broker has accepted and it is removed
        steps.append("read")
        if faults["readStops"]:
            faults["readStops"] -= 1
            continue
        steps.append("send")
        if faults["refused"]:
            faults["refused"] -= 1
        elif faults["sendStops"]:
            faults["sendStops"] -= 1
        else:
            steps.append("clear")
            row = False
    return result


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "outbox-order", "answers": [solve(c) for c in cases]}))
