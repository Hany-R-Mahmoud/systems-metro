"""Oracle for demand-driven sending, from rules K716 and K717."""
import json
import sys


def solve(case):
    sent = waiting = owed = 0
    for event in case["events"]:
        if event["kind"] == "ask":
            owed += event["n"]  # adds to what is still owed
        else:
            waiting += event["n"]
        # Send one at a time, never more than was asked for.
        while owed and waiting:
            owed, waiting, sent = owed - 1, waiting - 1, sent + 1
    values = {"sent": sent, "held": waiting, "owed": owed}
    answer = {d["id"]: values[d["id"]] for d in case["dials"]}
    return {"id": case["id"], "answer": answer, "rules": ["K716", "K717"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "demand-credit", "answers": [solve(c) for c in cases]}))
