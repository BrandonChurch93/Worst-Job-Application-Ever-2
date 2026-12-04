sh /tmp/chk10.sh
cd /tmp/c8s-chk && git apply /tmp/acting-line.patch && node pipeline/change002/c8s-arena-frames.mjs --base /tmp/c8s-base > /tmp/chk11-frames.log 2>&1; echo "EXIT $?" >> /tmp/chk11-frames.log
npx tsc --noEmit -p . > /tmp/chk11-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/chk11-tsc.log
git checkout -q src/cursor/model/material.ts
touch /tmp/chk11.done
