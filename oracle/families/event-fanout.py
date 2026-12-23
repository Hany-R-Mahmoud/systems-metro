"""Oracle for event fan-out, from rules K1216 to K1219."""
import json
import sys


def solve(case):
    paths = []
    used = {"K1216"}  # every subscription gets its own copy
    for sub in case["subs"]:
        path = ["pub", "topic"]
        if sub["takes"] is not None and case["event"] not in sub["takes"]:
            used.add("K1217")  # filtered out: no copy goes in
        else:
            path.append("q-" + sub["id"])
            up = [i["id"] for i in sub["instances"] if i["up"]]
            if len(up) > 1:
                raise ValueError("two running instances: two right answers")
            if not up:
                used.add("K1219")  # the copy waits
            else:
                path.append(up[0])  # one instance processes it
                if len(sub["instances"]) > 1:
                    used.add("K1218")
        paths.append(path)
    return {"id": case["id"], "answer": {"parts": paths}, "rules": sorted(used)}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "event-fanout", "answers": [solve(c) for c in cases]}))
