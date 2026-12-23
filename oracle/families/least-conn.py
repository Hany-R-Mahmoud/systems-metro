"""Oracle for least connections, from rules K306 and K307."""
import json
import sys


def solve(case):
    count = {s["id"]: s["open"] for s in case["servers"]}
    picks = []
    for event in case["events"]:
        if "close" in event:
            count[event["close"]] -= event["count"]
            assert count[event["close"]] >= 0, "closed more than were open"
            continue
        low = min(count.values())
        level = [name for name, open_now in count.items() if open_now == low]
        assert len(level) == 1, "cases never have a tie"
        picks.append([level[0]])
        count[level[0]] += 1
    return {"id": case["id"], "answer": {"parts": picks}, "rules": ["K306", "K307"], "openAtEnd": count}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "least-conn", "answers": [solve(c) for c in cases]}))
