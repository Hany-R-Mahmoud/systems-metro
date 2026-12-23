"""Oracle for where each copy belongs, from rules K401 to K404 and K1."""
import json
import sys


def solve(case):
    slots = {}
    left = []
    for item in case["items"]:
        if item["directive"] == "no-store":
            left.append(item["id"])  # K403: no cache may keep it
            continue
        if item["kind"] == "row":
            slot = "data"  # K1: the application keeps data items beside it
        elif item["directive"] == "private":
            slot = "device"  # K402: never in a shared cache
        else:
            slot = "edge"  # K401, K404: one shared copy near all users
        assert slot not in slots, "two items want one slot"
        slots[slot] = item["id"]
    assert len(slots) == 3 and len(left) == 1, "one item of each sort is needed"
    return {
        "id": case["id"],
        "answer": slots,
        "rules": ["K402", "K403", "K404", "K1"],
        "notCached": left[0],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "cache-place", "answers": [solve(c) for c in cases]}))
