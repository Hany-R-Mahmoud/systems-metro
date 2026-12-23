"""Oracle for the weakest SQL-standard level that is enough, from rules K510 to K512."""
import json
import sys

# What each exact text needs to be prevented.
NEEDS = {
    "A live dashboard figure. Uncommitted or changing values are all acceptable.": "nothing",
    "Watches an import's progress. Unfinished or shifting rows do no harm.": "nothing",
    "Must never act on a balance another session wrote and may still roll back.": "dirty",
    "Must not quote a price that is written but not yet committed.": "dirty",
    "Must not raise an alert from a quantity its writer has not committed.": "dirty",
    "Reads one account row twice. Both reads must give the same balance.": "nonrepeatable",
    "Looks up one student's mark twice. It must not change between the two.": "nonrepeatable",
    "Reads the same fee row at the start and the end. The values must match.": "nonrepeatable",
    "Lists who is on call, then lists again. No new matching row may appear.": "phantom",
    "Runs one search for overdue bills twice. The set of rows must not change.": "phantom",
    "Searches Monday's bookings twice. No extra booking may turn up.": "phantom",
    "Two clerks count free berths, then each books one. The result must fit a one-by-one run.": "anomaly",
    "Two buyers check the funds, then spend. It must end as if they took turns.": "anomaly",
}

# K510 to K512: the first level, weakest first, that the standard says forbids it.
LEVEL = {"nothing": "ru", "dirty": "rc", "nonrepeatable": "rr", "phantom": "se", "anomaly": "se"}
RULE = {"ru": "K510", "rc": "K510", "rr": "K511", "se": "K512"}


def solve(case):
    answer = {item["id"]: LEVEL[NEEDS[item["text"]]] for item in case["items"]}
    return {"id": case["id"], "answer": answer, "rules": sorted({RULE[b] for b in answer.values()})}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "anomaly-level", "answers": [solve(c) for c in cases]}))
