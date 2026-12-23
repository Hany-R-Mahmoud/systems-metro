"""python3 tests/c/check_random.py <n>: the engine's random cases of every kind against the oracle."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def same(left, right):
    """Field by field, and True is not 1."""
    return json.dumps(left, sort_keys=True) == json.dumps(right, sort_keys=True)


def oracle(family, cases, *flags):
    """The answers of oracle/families/<family>.py, in case order, without their ids."""
    path = ROOT / "oracle/families" / f"{family}.py"
    run = subprocess.run(
        [sys.executable, "-B", str(path), *flags],
        input=json.dumps({"cases": cases}), capture_output=True, text=True, timeout=600,
    )
    if run.returncode:
        raise RuntimeError((run.stderr.strip().splitlines() or [f"exit {run.returncode}"])[-1])
    answers = json.loads(run.stdout)["answers"]
    if len(answers) != len(cases):
        raise RuntimeError(f"{len(answers)} answers for {len(cases)} cases")
    for case, answer in zip(cases, answers):
        if answer.pop("id", case["id"]) != case["id"]:
            raise RuntimeError(f"answers out of order at {case['id']}")
    return answers


def main(count):
    run = subprocess.run(
        ["node", str(HERE / "check_random.mjs"), str(count)],
        capture_output=True, text=True, check=True, timeout=600,
    )
    bad = 0
    for family, rows in json.loads(run.stdout).items():
        cases = [row["case"] for row in rows]
        try:
            wanted = (("solve", oracle(family, cases)), ("report", oracle(family, cases, "--report")))
        except (RuntimeError, OSError, ValueError, KeyError, subprocess.TimeoutExpired) as error:
            print(f"{family}: oracle failed: {error}")
            bad += 1
            continue
        differences = [
            (row["case"], name, row[name], answer)
            for name, answers in wanted
            for row, answer in zip(rows, answers)
            if not same(row[name], answer)
        ]
        print(f"{family}: {len(rows)} cases, {len(differences)} differences")
        if differences:
            bad += 1
            case, name, engine, expected = differences[0]
            print(f"  {name} of {json.dumps(case)}\n  engine {json.dumps(engine)}\n  oracle {json.dumps(expected)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(int(sys.argv[1])))
