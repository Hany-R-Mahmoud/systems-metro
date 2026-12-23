"""Oracle for the four gRPC call shapes: who sends a series of messages (K220)."""
import json
import sys

# text -> (caller sends a series, server sends a series)
SERIES = {
    "One user id in, one profile back": (False, False),
    "One cart in, one total back": (False, False),
    "One photo in, one caption back": (False, False),
    "One question in, one yes or no back": (False, False),
    "One huge file in one message, one receipt back": (False, False),
    "One subscribe in, prices keep coming": (False, True),
    "One search in, results arrive one by one": (False, True),
    "One job id in, many progress notes back": (False, True),
    "One city in, weather updates keep coming": (False, True),
    "Readings sent one at a time, one average back": (True, False),
    "A file sent in parts, one receipt back": (True, False),
    "Log lines sent one by one, one count back": (True, False),
    "Map points sent one by one, one distance back": (True, False),
    "Both people keep sending chat lines": (True, True),
    "Audio parts go up as captions come down": (True, True),
    "Each player keeps sending and receiving moves": (True, True),
    "Edits keep flowing both ways": (True, True),
}
SHAPE = {(False, False): "u", (False, True): "ss", (True, False): "cs", (True, True): "bi"}


def solve(case):
    answer = {call["id"]: SHAPE[SERIES[call["text"]]] for call in case["calls"]}
    return {"id": case["id"], "answer": answer, "rules": ["K220"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "grpc-shape", "answers": [solve(c) for c in cases]}))
