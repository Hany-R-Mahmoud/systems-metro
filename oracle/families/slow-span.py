"""Oracle for the service with the most time of its own, from rules K1011 and K1013."""
import json
import sys


def solve(case):
    spans = {span["id"]: span for span in case["spans"]}
    assert len({s["node"] for s in spans.values()}) == len(spans), "one span a service, so a path names one chain"
    children = {sid: [] for sid in spans}
    roots = []
    for span in case["spans"]:
        if span["parent"] is None:
            assert span["by"] == "no parent"
            roots.append(span)
        else:
            assert span["by"] == "by " + spans[span["parent"]]["name"], "the screen must name the real parent"
            children[span["parent"]].append(span)
    assert len(roots) == 1 and roots[0]["node"] == "gw"
    links = {frozenset((l["from"], l["to"])) for l in case["board"]["links"]}
    own, paths = {}, {}

    def visit(span, path):
        paths[span["node"]] = path
        free, spent = span["startMs"], 0
        for child in sorted(children[span["id"]], key=lambda s: s["startMs"]):
            # One call at a time, inside the parent.
            assert child["startMs"] >= free and child["startMs"] + child["ms"] <= span["startMs"] + span["ms"]
            free = child["startMs"] + child["ms"]
            spent += child["ms"]
            assert frozenset((span["node"], child["node"])) in links, "a call needs a link on the board"
            visit(child, path + [child["node"]])
        own[span["node"]] = span["ms"] - spent

    visit(roots[0], ["gw"])
    assert len(own) == len(spans), "every span hangs from the root"
    top = max(own.values())
    winners = [node for node, value in own.items() if value == top]
    assert len(winners) == 1 and winners[0] != "gw", "one answer, never the root"
    return {"id": case["id"], "answer": paths[winners[0]], "own": own, "rules": ["K1011", "K1013"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "slow-span", "answers": [solve(c) for c in cases]}))
