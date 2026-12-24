#!/bin/zsh
# Runs `ga verify --only <suite>` for each suite named, one at a time, from the repo root.
# Waits while the one-minute load is 20 or more (up to 30 minutes per suite, then skips it).
# Full output: .logs/verify-<suite>.log. One line per suite: .logs/verify-summary.txt.
# Use: zsh tests/verify/run.sh launch restart assets
cd "$(dirname "$0")/../.." || exit 2
mkdir -p .logs
head_commit=$(git rev-parse --short HEAD)
for suite in "$@"; do
  waited=0
  while [ "$(sysctl -n vm.loadavg | awk '{ print int($2) }')" -ge 20 ] && [ $waited -lt 60 ]; do
    sleep 30
    waited=$((waited + 1))
  done
  if [ $waited -ge 60 ]; then
    echo "$(date '+%H:%M') $suite SKIPPED load stayed at 20 or more for 30 minutes (main $head_commit)" >> .logs/verify-summary.txt
    continue
  fi
  start=$(date +%s)
  node --import ./tests/verify/csp-preload.mjs node_modules/.bin/ga verify systems-metro --only "$suite" > ".logs/verify-$suite.log" 2>&1
  code=$?
  line=$(grep -E "^\[ga\] $suite (PASS|FAIL|NOT_RUN|WARN|SKIP|OFF)" ".logs/verify-$suite.log" | tail -1 | cut -c1-300)
  [ -z "$line" ] && line=$(grep -E "^[^ ] $suite " ".logs/verify-$suite.log" | tail -1 | cut -c1-300)
  echo "$(date '+%H:%M') $suite exit=$code $(( $(date +%s) - start ))s (main $head_commit) $line" >> .logs/verify-summary.txt
done
echo "$(date '+%H:%M') batch done: $*" >> .logs/verify-summary.txt
