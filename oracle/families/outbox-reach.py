"""Oracle for where a new order and its news get to, from rules K722, K723 and K724."""
import json
import sys


def walk(design, fault):
    seen = ["shopper", "app"]  # the shopper always hands the order to the app
    if design == "outbox":
        if fault == "db-rejects":  # change and event row share one transaction, so neither is kept
            return seen
        # Once committed, the separate relay carries the row on, whatever happens to the app, and tries again.
        return seen + ["db", "relay", "broker"]
    steps = ["db", "broker"] if design == "save-send" else ["broker", "db"]
    for number, step in enumerate(steps):
        refused = (step == "db" and fault == "db-rejects") or (step == "broker" and fault == "broker-late")
        if refused:
            break  # the app stops at its first error
        if number:
            seen.append("app")  # back through the app to reach the second place
        seen.append(step)
        if number == 0 and fault == "app-dies":
            break
    return seen


def solve(case):
    parts = [walk(p["design"], p["fault"]) for p in case["parts"]]
    return {"id": case["id"], "answer": {"parts": parts}, "rules": ["K722", "K723", "K724"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "outbox-reach", "answers": [solve(c) for c in cases]}))
