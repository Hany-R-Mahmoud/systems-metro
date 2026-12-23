"""Oracle for the rush-limiter family: cases on stdin, answers on stdout (--report for reports)."""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sim"))
import model

model.run_family("rush-limiter", sys.argv[1:])
