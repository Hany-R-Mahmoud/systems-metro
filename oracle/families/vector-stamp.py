"""Oracle for vector clocks over a send and its receive (or a relay of two), from rule K807."""
import json
import sys

PLACES = ["Dam", "Mill", "Pier"]


def tick(vector, proc):
    after = list(vector)
    after[PLACES.index(proc)] += 1
    return after


def receive(vector, proc, message):
    return [max(own, got) for own, got in zip(tick(vector, proc), message)]


def solve(case):
    clocks = case["clocks"]
    sent = tick(clocks[case["from"]], case["from"])
    if "via" in case:
        via = case["via"]
        middle = receive(clocks[via], via, sent)
        # Sending on is one more event at the middle process.
        results = {"m": middle, "f": receive(clocks[case["to"]], case["to"], tick(middle, via))}
    else:
        results = {"s": sent, "r": receive(clocks[case["to"]], case["to"], sent)}
    answer = {f"{key}-{place}": count for key, vector in results.items() for place, count in zip(PLACES, vector)}
    return {"id": case["id"], "answer": answer, "rule": "K807"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "vector-stamp", "answers": [solve(c) for c in cases]}))
