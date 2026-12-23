"""Oracle for one reader overlapping an update, from rules K3, K411 and K412.

Simplified model: a step takes effect when it ends, and all end times differ.
"""
import json
import sys


def solve(case):
    writer, reader = case["writer"], case["reader"]
    delete_first = case["writerOrder"] == "delete-then-save"
    first, second = ("drop", "save") if delete_first else ("save", "drop")
    took = {"save": writer["saveMs"], "drop": writer["deleteMs"]}
    ends = {first: took[first], second: took[first] + took[second]}

    check = reader["startMs"] + reader["checkMs"]
    ends["check"] = check
    # A hit needs a copy from the start that the writer has not deleted yet.
    hit = case["cachedAtStart"] and check < ends["drop"]
    if not hit:
        ends["load"] = check + reader["loadMs"]
        ends["fill"] = ends["load"] + reader["fillMs"]
    assert len(set(ends.values())) == len(ends), case["id"] + ": two steps end together"

    database = "old"
    cache = "old" if case["cachedAtStart"] else None
    loaded = None
    for step in sorted(ends, key=ends.get):
        if step == "save":
            database = "new"
        elif step == "drop":
            cache = None
        elif step == "load":
            loaded = database
        elif step == "fill":
            cache = loaded

    next_read = cache or database
    if next_read == "new":
        rule = "K3"
    elif delete_first and ends["drop"] < ends["load"] < ends["save"]:
        rule = "K411"  # the reader missed inside the gap the delete opened
    else:
        rule = "K412"  # an old load landed in the cache after the delete

    order = sorted(ends, key=ends.get)
    return {
        "id": case["id"],
        "answer": order + ["next-" + next_read],
        "rule": rule,
        "hit": hit,
        "nextRead": next_read,
        "steps": [{"step": s, "endsAtMs": ends[s]} for s in order],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "update-race", "answers": [solve(c) for c in cases]}))
