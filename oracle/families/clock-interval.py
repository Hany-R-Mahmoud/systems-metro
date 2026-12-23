"""Oracle for ordering two readings with error bounds, from rule K802."""
import json
import sys


def order(x, y):
    # Surely earlier: the latest possible moment comes before the other's earliest. Touching is not enough.
    if x["t"] + x["e"] < y["t"] - y["e"]:
        return "x"
    if y["t"] + y["e"] < x["t"] - x["e"]:
        return "y"
    return "unsure"


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "clock-interval", "answers": [
    {"id": c["id"], "answer": {p["id"]: order(p["x"], p["y"]) for p in c["pairs"]}, "rule": "K802"} for c in cases
]}))
