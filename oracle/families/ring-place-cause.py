"""Oracle for ring-place-cause, from K617 and K618.

K617: positions form a loop; a key belongs to the first node clockwise past its
spot, and no key sits exactly on a node. K618: a joining node takes over part of
one neighbour's stretch; other keys stay. The case names the full node, the most
keys it may hold and the most keys that may move. The new node may not sit on a
node or a key.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A new node placed just past the full node takes over some of its keys."
RING = 100


def owner(nodes, spot):
    for step in range(1, RING):
        for name, pos in nodes.items():
            if pos == (spot + step) % RING:
                return name


def right(case, answer):
    at = answer.get("at") if isinstance(answer, dict) else None
    taken = [n["pos"] for n in case["nodes"]] + case["keys"]
    if type(at) is not int or not 0 <= at < RING or at in taken:
        return False
    before = {n["id"]: n["pos"] for n in case["nodes"]}
    after = dict(before, d=at)
    held = sum(owner(after, k) == case["full"] for k in case["keys"])
    moved = sum(owner(after, k) != owner(before, k) for k in case["keys"])
    return held <= case["max"] and moved <= case["move"]


def key_of(case):
    accepts = [{"at": at} for at in range(RING) if right(case, {"at": at})]
    taken = [n["pos"] for n in case["nodes"]] + case["keys"]
    past = next(n["pos"] for n in case["nodes"] if n["id"] == case["full"])
    while past in taken:
        past = (past + 1) % RING
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"at": past}},
        "extremes": [{"at": 0}, {"at": RING - 1}],
        "rules": ["K617", "K618"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "ring-place-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
