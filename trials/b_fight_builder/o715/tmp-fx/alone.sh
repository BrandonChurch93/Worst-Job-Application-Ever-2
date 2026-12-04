#!/bin/bash
# each red file alone: first on the branch (worktree at 29bb76a6), then on the base (wja-merge at ee2da368)
WT=/home/user/workspace/wja-scratch/c8/fight-wt; BASE=/home/user/workspace/wja-merge
L=/tmp/fx/alone/RESULT.txt
echo "wt HEAD $(git -C $WT rev-parse --short=8 HEAD) lines $(git -C $WT status --porcelain | wc -l); base HEAD $(git -C $BASE rev-parse --short=8 HEAD) lines $(git -C $BASE status --porcelain | wc -l) at $(date -u +%FT%TZ)" > $L
for f in $(cut -d' ' -f1 /tmp/fx/red-29bb.txt | sort -u); do
  n=$(basename $f .test.ts)
  (cd $WT && npx vitest run $f > /tmp/fx/alone/wt-$n.log 2>&1; echo "ALONE 29bb76a6 $f EXIT $? at $(date -u +%FT%TZ)" >> $L)
  (cd $BASE && npx vitest run $f > /tmp/fx/alone/base-$n.log 2>&1; echo "ALONE ee2da368 $f EXIT $? at $(date -u +%FT%TZ)" >> $L)
done
echo "wt lines $(git -C $WT status --porcelain | wc -l); base lines $(git -C $BASE status --porcelain | wc -l) at $(date -u +%FT%TZ)" >> $L
echo "ALONE DONE" >> $L
