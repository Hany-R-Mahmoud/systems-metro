"""Oracle for an HTTP/1.1 request and its reply, from rules K114 to K117."""
import json
import sys

STATUS = {"found": "s200", "deleted": "s204", "missing": "s404"}  # K116


def solve(case):
    request = ["start", "host", "blank"]  # K114 order, K115 Host required
    status = STATUS[case["result"]]
    reply = [status]
    if status != "s204":  # there is content to describe
        reply.append(f"len{len(case['body'].encode('ascii'))}")  # K117: bytes of the body only
    reply.append("blank")
    if status != "s204" and case["method"] != "HEAD":  # K117: 204 and HEAD end here
        reply.append("body")
    return {"id": case["id"], "answer": {"parts": [request, reply]}, "rules": ["K114", "K115", "K116", "K117"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "http-message", "answers": [solve(c) for c in cases]}))
