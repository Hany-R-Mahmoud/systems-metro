"""Oracle for the order of TLS 1.3 messages, from rules K122, K124 and K125."""
import json
import sys


def solve(case):
    mode = case["mode"]
    flight = ["ch"]
    if mode == "early":
        flight.append("early")  # early data goes with the first message
    flight += ["sh", "ee"]
    if mode == "full":
        flight += ["cert", "cv"]  # a pre-shared key replaces these two
    flight += ["sf", "cf"]
    if mode != "early":
        flight.append("req")  # in the early case the request has already gone
    rules = {"full": ["K122"], "resume": ["K124"], "early": ["K124", "K125"]}[mode]
    return {"id": case["id"], "answer": flight, "replayable": mode == "early", "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "tls-flight", "answers": [solve(c) for c in cases]}))
