"""Oracle for routing around unhealthy servers, from rules K306, K315, K316 and K317."""
import json
import sys


def in_rotation(checks, fall, rise):
    inside = True
    run = 0  # results in a row that argue for changing sides
    for result in checks.split():  # "P F F": P passed, F failed
        run = run + 1 if (result == "F") == inside else 0
        if run == (fall if inside else rise):
            inside = not inside
            run = 0
    return inside


def solve(case):
    healthy = [s for s in case["servers"] if in_rotation(s["checks"], case["fall"], case["rise"])]
    fail_open = not healthy  # K317: all out means all of them get requests
    chosen = min(healthy or case["servers"], key=lambda s: s["open"])  # K306
    return {
        "id": case["id"],
        "inRotation": [s["id"] for s in healthy],
        "failOpen": fail_open,
        "answer": ["client", "lb", chosen["id"]],
        "rules": ["K306", "K315", "K316", "K317"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "health-route", "answers": [solve(c) for c in cases]}))
