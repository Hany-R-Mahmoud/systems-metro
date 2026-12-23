"""Oracle for the single order of all events, from rules K805 and K806."""
import json
import sys


def solve(case):
    # By number; equal numbers by the agreed ranking of processes, never by name or list place.
    rank = {proc: place for place, proc in enumerate(case["rank"])}
    events = sorted(case["events"], key=lambda e: (e["stamp"], rank[e["proc"]]))
    return {"id": case["id"], "answer": [e["id"] for e in events], "rules": ["K805", "K806"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "lamport-order", "answers": [solve(c) for c in cases]}))
