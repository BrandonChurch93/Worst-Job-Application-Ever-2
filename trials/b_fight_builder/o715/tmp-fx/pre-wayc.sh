#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/pre-wayc.log
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "HEAD $(git rev-parse --short=8 HEAD), status lines $(git status --porcelain | wc -l) at $(st)" > $L
npx tsc --noEmit > /tmp/fx/tsc-wayc.log 2>&1; echo "TSC-WAYC EXIT $? at $(st)" >> $L
npx vitest run tests/c8s-fight-*.test.ts > /tmp/fx/mine-wayc.log 2>&1; echo "MINE-WAYC EXIT $? at $(st)" >> $L
echo "PRE DONE" >> $L
