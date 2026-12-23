"""Oracle for the rush-shortener family: cases on stdin, answers on stdout (--report for reports)."""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sim"))
import model

model.run_family("rush-shortener", sys.argv[1:])
