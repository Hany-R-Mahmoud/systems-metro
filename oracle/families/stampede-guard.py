"""Oracle for one burst on one expired key, from rules K413 to K416.

Simplified model: the load started at 0 fills the cache at loadMs, so a caller
at or after that moment gets the new value and counts nowhere.
"""
import json
import sys


def solve(case):
    guard, load = case["guard"], case["loadMs"]
    reads = waits = old = 0
    timed_out = False
    callers = []
    for at in case["arrivalsMs"]:
        if at >= load:
            got = "new"
        elif guard == "none":  # K413: every miss reads the database
            got = "read"
            reads += 1
            waits += 1
        elif guard == "serve-stale":  # K416: old value at once, one refresh
            got = "old"
            old += 1
        else:  # K414: one loads, the rest wait
            waits += 1
            if at == 0:
                got = "read"
                reads += 1
            elif load - at > case["waitLimitMs"]:  # K415: gives up and reads
                got = "wait-then-read"
                reads += 1
                timed_out = True
            else:
                got = "wait"
        callers.append({"atMs": at, "got": got})
    if guard == "serve-stale":
        reads = 1
    rule = {"none": "K413", "serve-stale": "K416"}.get(guard, "K415" if timed_out else "K414")
    return {
        "id": case["id"],
        "answer": {"reads": reads, "waits": waits, "old": old},
        "rule": rule,
        "callers": callers,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "stampede-guard", "answers": [solve(c) for c in cases]}))
