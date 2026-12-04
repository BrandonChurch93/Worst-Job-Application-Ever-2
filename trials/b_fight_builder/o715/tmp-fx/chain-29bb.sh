#!/bin/bash
# the checks on the committed state 29bb76a6 in the fight worktree (scratch stashed as 58ece182); the Builder's three conditions
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/chain-29bb.log
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "HEAD $(git rev-parse --short HEAD) at $(st)" > $L
echo "STATUS-START lines $(git status --porcelain | wc -l) at $(st)" >> $L
npm run build > /tmp/fx/build-29bb.log 2>&1; echo "BUILD EXIT $? at $(st)" >> $L
npx vitest run > /tmp/fx/suite-29bb.log 2>&1; echo "SUITE EXIT $? at $(st)" >> $L
A=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
if [ "$A" -ge 850 ]; then
  echo "frames check started at $(st), disk $A" >> $L
  node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > /tmp/fx/frames-29bb.log 2>&1; echo "FRAMES EXIT $? at $(st)" >> $L
else
  echo "FRAMES NOT RUN: disk $A under 850 at $(st)" >> $L
fi
echo "STATUS-END lines $(git status --porcelain | wc -l), HEAD $(git rev-parse --short HEAD) at $(st)" >> $L
echo "CHAIN DONE" >> $L
