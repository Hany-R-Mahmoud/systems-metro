"""Oracle for which jobs survive a stopped worker, from rules K701, K703 and K726."""
import json
import sys


def solve(case):
    up, waiting, done, jobs, overflowed = True, [], set(), [], False
    for event in case["events"]:
        if event == "down":
            up = False
        elif event == "up":
            up = True
            done.update(waiting)
            waiting = []
        else:
            jobs.append(event)
            if up:
                done.add(event)
            elif case["path"] == "queue":
                if len(waiting) < case["limit"]:
                    waiting.append(event)
                else:
                    overflowed = True
                    if case["full"] == "drop-oldest":
                        waiting = waiting[1:] + [event]
            # a direct call to a stopped worker fails and is not sent again
    return {
        "id": case["id"],
        "answer": [j for j in jobs if j in done],
        "never": [j for j in jobs if j not in done],
        "rule": ("K726" if case["full"] == "refuse-new" else "K703") if overflowed else "K701",
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "queue-outage", "answers": [solve(c) for c in cases]}))
