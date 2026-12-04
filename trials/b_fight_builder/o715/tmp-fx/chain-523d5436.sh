#!/bin/bash
# build and frames check on the local commit 523d5436 in the fight worktree (no suite: the one full suite is the wiring helper's, the Builder 12:16 PM MT)
cd /home/user/workspace/wja-scratch/c8/fight-wt
L=/tmp/fx/chain-523d5436.log
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
echo "HEAD $(git rev-parse --short=8 HEAD) at $(st)" > $L
echo "STATUS-START lines $(git status --porcelain | wc -l) at $(st)" >> $L
npm run build > /tmp/fx/build-523d5436.log 2>&1; echo "BUILD EXIT $? at $(st)" >> $L
A=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
if [ "$A" -ge 850 ]; then
  echo "frames check started at $(st), disk $A" >> $L
  node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > /tmp/fx/frames-523d5436.log 2>&1; echo "FRAMES EXIT $? at $(st)" >> $L
else
  echo "FRAMES NOT RUN: disk $A under 850 at $(st)" >> $L
fi
echo "STATUS-END lines $(git status --porcelain | wc -l), HEAD $(git rev-parse --short=8 HEAD) at $(st)" >> $L
echo "CHAIN DONE" >> $L
