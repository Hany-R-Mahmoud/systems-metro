"""Oracle for where each key's newest write ends up, from rules K4, K405, K406, K1, K2."""
import json
import sys

RULE = {"write-through": "K4", "write-behind": "K405", "write-around": "K406"}


def solve(case):
    strategy = case["strategy"]
    newest = {k: 0 for k in case["keys"]}  # version 0 is the old value
    database = dict(newest)
    cache = {}
    waiting = set()  # write-behind: keys not yet copied
    for version, event in enumerate(case["events"], 1):
        do = event["do"]
        key = event.get("key")
        if do == "write":
            newest[key] = version
            if strategy == "write-through":
                cache[key] = database[key] = version
            elif strategy == "write-behind":
                cache[key] = version
                waiting.add(key)
            else:
                assert key not in cache, "no rule covers this write"
                database[key] = version
        elif do == "read":
            cache.setdefault(key, database[key])
        elif do == "flush":
            assert strategy == "write-behind"
            for k in waiting:
                database[k] = cache[k]
            waiting.clear()
        else:
            assert do == "wipe"
            cache.clear()
            waiting.clear()
    answer = {}
    for key, version in newest.items():
        stored = database[key] == version
        held = cache.get(key) == version
        answer[key] = "both" if stored and held else "db" if stored else "cache" if held else "lost"
    return {"id": case["id"], "answer": answer, "rule": RULE[strategy]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "write-outcome", "answers": [solve(c) for c in cases]}))
