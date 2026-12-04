#!/bin/bash
# third column: each red file alone on 698f8afa (what origin/agent/c8s-fight holds), in the fight worktree, detached, then back to the branch
WT=/home/user/workspace/wja-scratch/c8/fight-wt; L=/tmp/fx/alone/RESULT698.txt
cd $WT || exit 9
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT CLEAN" > $L; exit 8; }
git checkout -q --detach 698f8afa || exit 7
echo "wt HEAD $(git rev-parse --short=8 HEAD) lines $(git status --porcelain | wc -l) at $(date -u +%FT%TZ)" > $L
npm run build > /tmp/fx/alone/build-698.log 2>&1; echo "BUILD 698f8afa EXIT $? at $(date -u +%FT%TZ)" >> $L
for f in $(cut -d' ' -f1 /tmp/fx/red-29bb.txt | sort -u); do
  n=$(basename $f .test.ts)
  npx vitest run $f > /tmp/fx/alone/o698-$n.log 2>&1; echo "ALONE 698f8afa $f EXIT $? at $(date -u +%FT%TZ)" >> $L
done
git checkout -q agent/c8s-fight; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD) lines $(git status --porcelain | wc -l) at $(date -u +%FT%TZ)" >> $L
npm run build > /tmp/fx/alone/build-back.log 2>&1; echo "BUILD 29bb76a6 EXIT $? at $(date -u +%FT%TZ)" >> $L
echo "ALONE698 DONE" >> $L
