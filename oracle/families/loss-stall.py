"""Oracle for what a lost packet holds back, from rules K118, K119 and K120."""
import json
import sys

RULE = {"1.1": "K118", "2": "K119", "3": "K120"}


def solve(case):
    version = case["version"]
    lost = set(case["lost"])
    held = set()
    for connection in case["connections"]:
        gaps = [p["n"] for p in connection if p["n"] in lost]
        if not gaps:
            continue  # a separate TCP connection is not touched
        if version == "3":
            held |= {p["file"] for p in connection if p["n"] in lost}  # own stream only
        else:
            # TCP delivers in order: nothing at or after the gap gets through
            held |= {p["file"] for p in connection if p["n"] >= min(gaps)}
    sent = sorted((p for c in case["connections"] for p in c), key=lambda p: p["n"])
    files = list(dict.fromkeys(p["file"] for p in sent))
    return {
        "id": case["id"],
        "answer": [f for f in files if f in held],
        "free": [f for f in files if f not in held],
        "rule": RULE[version],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "loss-stall", "answers": [solve(c) for c in cases]}))
