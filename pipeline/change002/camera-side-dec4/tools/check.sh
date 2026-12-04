#!/bin/bash
cd /tmp/k1/fs
cp /tmp/k1/lens-probe.keep5.ts tests/zz-lens-probe.test.ts
npx vitest run tests/zz-lens-probe.test.ts > /tmp/k1/zz-lens-probe.log 2>&1; rc=$?; echo "PROBE EXIT $rc"; tail -1 /tmp/k1/zz-lens-probe2.txt; cp /tmp/k1/zz-lens-probe2.txt /tmp/k1/lens-numbers-work.txt
sed -i 's/"dropped": \[\]/"dropped": [45]/' src/scenes/fight/clock/cut.json && node src/scenes/fight/clock/generate.mjs > /tmp/k1/gen45.log 2>&1; rc=$?; echo "GEN EXIT $rc"
npx vitest run tests/zz-lens-probe.test.ts > /tmp/k1/zz-lens-probe45.log 2>&1; rc=$?; echo "PROBE45 EXIT $rc"; tail -1 /tmp/k1/zz-lens-probe2.txt
rm -f tests/zz-lens-probe.test.ts
git checkout -q -- src/scenes/fight/clock; rc=$?; echo "RESTORE EXIT $rc"
npx tsc --noEmit -p . > /tmp/k1/tsc.log 2>&1; rc=$?; echo "TSC EXIT $rc"; tail -3 /tmp/k1/tsc.log
git status --short
echo "BAD MARKS $(git diff | grep -c '^+.*\(—\|!\)')"
date -u
