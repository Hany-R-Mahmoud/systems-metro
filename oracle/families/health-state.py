"""Oracle for health check thresholds, from rules K315 and K316."""
import json
import sys


def solve(case):
    inside = True
    since_change = []  # check results since the server last changed sides
    steps = []
    for result in case["checks"]:
        since_change.append(result)
        wanted = "fail" if inside else "pass"
        need = case["fall"] if inside else case["rise"]
        # The server changes sides when the last `need` results all say so, with no break.
        if since_change[-need:] == [wanted] * need:
            steps.append("goes-out" if inside else "comes-back")
            inside = not inside
            since_change = []
        else:
            steps.append("stays-in" if inside else "stays-out")
    return {"id": case["id"], "answer": steps, "rules": ["K315", "K316"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "health-state", "answers": [solve(c) for c in cases]}))
