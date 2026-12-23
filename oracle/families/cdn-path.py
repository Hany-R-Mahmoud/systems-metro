"""Oracle for the path of requests through a CDN, from rules K5, K321, K322 and K323."""
import json
import sys


def solve(case):
    edge = min(case["edges"], key=lambda e: e["latencyMs"])  # K321: lowest delay, copy or not
    name = edge["id"]
    # The moment the edge's copy was fetched, with the first request at time 0.
    fetched = None if edge["age"] is None else -edge["age"]
    now = 0
    paths = []
    hits = []
    for gap in case["after"]:
        now += gap
        hit = fetched is not None and now - fetched < case["lifetime"]  # K5: equal is stale
        hits.append(hit)
        if hit:
            paths.append(["user", name, "user"])
        else:
            paths.append(["user", name, "origin", name, "user"])  # K322
            if not case["private"]:  # K323: a private response is not stored
                fetched = now
    return {
        "id": case["id"],
        "edge": name,
        "hits": hits,
        "answer": {"parts": paths},
        "rules": ["K5", "K321", "K322", "K323"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "cdn-path", "answers": [solve(c) for c in cases]}))
