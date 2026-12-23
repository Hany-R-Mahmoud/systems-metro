"""Oracle for the choice of signal, from rules K1001 to K1003."""
import json
import sys

# A number over many requests or a period is a metric (K1001), what one service
# wrote down about one event is a log (K1002), one request's route or time is a
# trace (K1003).
BIN = {
    "Errors per minute?": "metric", "CPU up this week?": "metric", "Orders per hour?": "metric",
    "Has load doubled?": "metric", "How full is disk?": "metric", "Are many slow now?": "metric",
    "Sign-ups today?": "metric",
    "Where did #81 go?": "trace", "#42: slowest hop?": "trace", "#63 waited where?": "trace",
    "#18 called what?": "trace", "#77: which path?": "trace", "#29: time per hop?": "trace",
    "Error text for #7?": "log", "SQL run at 9:14?": "log", "Startup warnings?": "log",
    "File that failed?": "log", "IP refused at 3am?": "log", "What did #5 send?": "log",
}


def solve(case):
    answer = {item["id"]: BIN[item["label"]] for item in case["items"]}
    return {"id": case["id"], "answer": answer, "rules": ["K1001", "K1002", "K1003"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "signal-pick", "answers": [solve(c) for c in cases]}))
