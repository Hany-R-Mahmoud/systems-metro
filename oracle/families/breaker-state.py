"""Oracle for the state of a circuit breaker after each call, from rules K911 to K914."""
import json
import sys


def solve(case):
    state, failures, interval, successes, opened = "closed", 0, 0, 0, None
    states = []
    for call in case["calls"]:
        t = call["t"]
        if state == "open" and t >= opened + case["openFor"]:  # K913
            state, successes = "half", 0
        if state == "closed":
            if t // case["window"] != interval:  # K911
                interval, failures = t // case["window"], 0
            if not call["ok"]:
                failures += 1
                if failures >= case["limit"]:  # K912
                    state, opened = "open", t
        elif state == "half":  # K914
            if not call["ok"]:
                state, opened = "open", t
            else:
                successes += 1
                if successes >= case["toClose"]:
                    state, failures, interval = "closed", 0, t // case["window"]
        states.append(state)
    return {"id": case["id"], "answer": {"parts": [[s] for s in states]}, "rules": ["K911", "K912", "K913", "K914"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "breaker-state", "answers": [solve(c) for c in cases]}))
