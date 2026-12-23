"""Oracle for when news arrives by webhook and by polling, from rule K228."""
import json
import sys


def solve(case):
    period = case["pollEvery"]
    arrivals = []  # (second, event second, tile): a poll lists the oldest event first
    for event in case["events"]:
        at = event["at"]
        arrivals.append((at, at, f"hook-{event['name']}"))
        poll = period
        while poll <= at:
            poll += period
        arrivals.append((poll, at, f"poll-{event['name']}"))
    arrivals.sort()
    return {
        "id": case["id"],
        "answer": [tile for _, _, tile in arrivals],
        "rules": ["K228"],
        "seconds": [second for second, _, _ in arrivals],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "event-arrival", "answers": [solve(c) for c in cases]}))
