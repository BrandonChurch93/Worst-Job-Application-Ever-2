#!/bin/bash
# low views with the furrow, then from above with it, then from above without it. One heavy job.
cd /home/user/workspace/wja-scratch/c8/wreck-wt
W=../wreck/s16
node ../wreck/frames.mjs --out $W/new --frames 9850,9900,9980,10060,10200 > $W/new.log 2>&1
git apply ../wreck/above-off.patch
node ../wreck/frames.mjs --out $W/newtop --frames 9850,9900,9980,10060,10200 > $W/newtop.log 2>&1
cp src/arena/wounds/furrow.ts /tmp/furrow.keep.ts
sed -i 's/^  const first = finishBeamAt(CUE.FIRE + 12) ?? finishBeamAt(CUE.FIRE)$/  const first = null as ReturnType<typeof finishBeamAt>/' src/arena/wounds/furrow.ts
node ../wreck/frames.mjs --out $W/nowtop --frames 9850,9900,9980,10060,10200 > $W/nowtop.log 2>&1
cp /tmp/furrow.keep.ts src/arena/wounds/furrow.ts
git apply -R ../wreck/above-off.patch
git diff | cmp -s - ../wreck/work16.patch && echo RESTORED > $W/done.log || echo NOTRESTORED > $W/done.log
