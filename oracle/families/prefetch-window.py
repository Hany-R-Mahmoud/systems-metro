"""Oracle for unconfirmed messages under a prefetch limit, from rules K718 and K719."""
import json
import sys


def solve(case):
    waiting = list(range(1, case["total"] + 1))
    held = []

    def push():
        while waiting and len(held) < case["limit"]:
            held.append(waiting.pop(0))

    push()
    for confirm in case["confirms"]:
        tag = int(confirm["id"][1:])
        assert tag in held, "a confirmation names a held message"
        held = [t for t in held if not (t == tag or (confirm["all"] and t < tag))]
        push()
    return {"id": case["id"], "answer": [f"M{t}" for t in held], "rules": ["K718", "K719"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "prefetch-window", "answers": [solve(c) for c in cases]}))
