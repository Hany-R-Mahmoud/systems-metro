"""Oracle for the order messages get done while failed ones stay hidden, from rules K720 and K721."""
import json
import sys


def solve(case):
    queue = [{"id": m["id"], "fails": m["fails"], "count": 0, "visible": 0} for m in case["messages"]]
    done = []
    now = 0
    while queue:
        # A message that has used every receive goes to dead letters when it would show again.
        queue = [m for m in queue if not (m["visible"] <= now and m["count"] >= case["tries"])]
        ready = [m for m in queue if m["visible"] <= now]
        if ready:
            message = ready[0]  # the list keeps the send order
            message["count"] += 1
            if message["count"] > message["fails"]:
                done.append(message["id"])
                queue.remove(message)
            else:
                message["visible"] = now + case["hide"]
        now += 1
    return {"id": case["id"], "answer": done, "rules": ["K720", "K721"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "retry-order", "answers": [solve(c) for c in cases]}))
