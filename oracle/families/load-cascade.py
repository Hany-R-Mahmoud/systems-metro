"""Oracle for overload spreading between servers, from rule K303."""
import json
import sys


def solve(case):
    alive = [s for s in case["servers"] if s["id"] != case["stopped"]]
    rounds = []
    while alive:
        # A share above capacity stops a server; a share equal to it does not.
        over = [s for s in alive if s["capacity"] * len(alive) < case["total"]]
        if not over:
            break
        rounds.append([s["id"] for s in over])
        alive = [s for s in alive if s not in over]
    down = {name for names in rounds for name in names}
    return {
        "id": case["id"],
        "answer": [s["id"] for s in case["servers"] if s["id"] in down],
        "rules": ["K303"],
        "rounds": rounds,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "load-cascade", "answers": [solve(c) for c in cases]}))
