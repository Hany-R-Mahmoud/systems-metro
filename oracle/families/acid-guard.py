"""Oracle for which ACID property protects the data, from rules K506 to K509."""
import json
import sys

RULE = {"a": "K506", "c": "K507", "i": "K508", "d": "K509"}

# Keyed on the exact text: what the situation shows decides the bin.
BIN = {
    # K506: stopped before commit, and nothing half-done is left.
    "The server dies after the debit, before commit. After restart the debit is gone.": "a",
    "A trip transaction adds a flight, then fails before commit. The flight row is gone.": "a",
    "The job stops at row 500 of 900, before commit. No price has changed.": "a",
    "The connection drops between two inserts, before commit. Neither row is kept.": "a",
    # K507: a declared constraint refuses the change.
    "A declared rule bars stock below 0, so a sale leaving -1 is not committed.": "c",
    "A declared rule allows one booking per seat. A second one for seat 12 fails.": "c",
    "Every order must name a real customer. An order for a missing one fails.": "c",
    "The column must stay between 0 and 100. A mark of 140 is not accepted.": "c",
    # K508: another session does not see uncommitted work.
    "Before a transfer commits, another session's report sees both old balances.": "i",
    "Halfway through new prices, shoppers see none of them until the commit.": "i",
    "A booking is written, not committed. Another session does not list it yet.": "i",
    "Half the salaries are changed, not committed. Others still read the old ones.": "i",
    # K509: committed work survives a failure.
    "Commit succeeds, then the power fails. The order is still there afterwards.": "d",
    "Marks were committed, then the server crashed. All are present after restart.": "d",
    "Commit returned, the machine rebooted, and the signature row is still there.": "d",
    "A deposit was committed just before a restart. It is still on record.": "d",
}


def solve(case):
    answer = {item["id"]: BIN[item["text"]] for item in case["items"]}
    return {"id": case["id"], "answer": answer, "rules": sorted({RULE[b] for b in answer.values()})}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "acid-guard", "answers": [solve(c) for c in cases]}))
