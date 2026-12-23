"""Oracle for choosing TCP or UDP, from rules K111, K112 and K113."""
import json
import sys


def pick(item):
    if item["receivers"] > 1:
        if item["lost"] == "needed":
            raise ValueError("no rule covers a needed message to many receivers")
        return "udp", "K113"
    if item["lost"] == "needed":
        return "tcp", "K111"
    return "udp", "K112"  # nothing to resend, so none of TCP's additions is needed


def solve(case):
    picks = {item["id"]: pick(item) for item in case["items"]}
    return {
        "id": case["id"],
        "answer": {key: transport for key, (transport, _) in picks.items()},
        "rules": sorted({rule for _, rule in picks.values()}),
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "transport-pick", "answers": [solve(c) for c in cases]}))
