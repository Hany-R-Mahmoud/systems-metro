"""Oracle for webhook deliveries, retries and repeats, from rules K229, K230 and K231."""
import json
import sys


def solve(case):
    path = ["sender"]
    recorded = case["seenBefore"]
    queued = 0
    delivered = False
    for outcome in case["tries"][: case["maxTries"]]:
        path.append("receiver")
        if outcome != "down":
            path += ["seen", "receiver"]
            if not recorded:  # queue the slow work, then reply
                path += ["queue", "receiver"]
                recorded = True
                queued += 1
        path.append("sender")
        if outcome == "ok":  # only a reply the sender receives ends the retries
            delivered = True
            break
    return {
        "id": case["id"],
        "answer": path,
        "rules": ["K229", "K230", "K231"],
        "queued": queued,
        "delivered": delivered,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "webhook-retry", "answers": [solve(c) for c in cases]}))
