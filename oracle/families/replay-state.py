"""Oracle for rebuilding state from events, from rules K1223 to K1225."""
import json
import sys


def change(events, event):
    """What one stored event does to the count of free lockers."""
    if event["kind"] == "undo":  # a new event that reverses an old one (K1224)
        return -change(events, events[event["of"] - 1])
    return -event["n"] if event["kind"] == "book" else event["n"]


def solve(case):
    events, snapshot = case["events"], case["snapshot"]
    count = case["start"] if snapshot is None else snapshot["value"]
    done = 0 if snapshot is None else snapshot["after"]  # K1225
    values = []
    for event in events[done:]:
        count += change(events, event)
        values.append("v" + str(count))
    return {"id": case["id"], "answer": values,
            "rules": ["K1223"] + (["K1224"] if any(e["kind"] == "undo" for e in events) else [])
            + (["K1225"] if snapshot else [])}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "replay-state", "answers": [solve(c) for c in cases]}))
