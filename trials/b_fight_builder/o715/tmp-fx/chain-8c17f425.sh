#!/bin/bash
# the checks on the committed state 8c17f425 (the mend, on the `down` commit 3a60f6c0) in the fight worktree; trial 4 scratch stashed.
# Order: fresh build, then the frames check while the disk allows it (850M or more), then the full suite. Nothing else runs meanwhile.
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/chain-8c17f425.log
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "HEAD $(git rev-parse --short=8 HEAD) at $(st)" > $L
echo "STATUS-START lines $(git status --porcelain | wc -l) at $(st)" >> $L
npm run build > /tmp/fx/build-8c17f425.log 2>&1; echo "BUILD EXIT $? at $(st)" >> $L
A=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
if [ "$A" -ge 850 ]; then
  echo "frames check started at $(st), disk $A" >> $L
  node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > /tmp/fx/frames-8c17f425.log 2>&1; echo "FRAMES EXIT $? at $(st)" >> $L
else
  echo "FRAMES NOT RUN: disk $A under 850 at $(st)" >> $L
fi
echo "STATUS-MID lines $(git status --porcelain | wc -l), HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
npx vitest run > /tmp/fx/suite-8c17f425.log 2>&1; echo "SUITE EXIT $? at $(st)" >> $L
echo "STATUS-END lines $(git status --porcelain | wc -l), HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
echo "CHAIN DONE" >> $L
