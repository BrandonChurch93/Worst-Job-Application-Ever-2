#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
L=../wreck/guard50.log; : > $L
echo "HEAD $(git rev-parse HEAD) dirty=$(git status --short | wc -l)" >> $L
npx vitest run tests/c8-wounds.test.ts tests/c8-wounds-furrow.test.ts tests/c8-wounds-wisps.test.ts tests/c8-wounds-feet.test.ts tests/c8-wounds-button.test.ts tests/c8-wounds-heave.test.ts tests/c8-wounds-channel.test.ts tests/c8-wounds-letters.test.ts tests/c8-wounds-blown.test.ts tests/b-camera.test.ts tests/k-film-path.test.ts > ../wreck/tmp/vt.log 2>&1; echo "VITEST EXIT $?" >> $L
node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > ../wreck/arena-frames-20.log 2>&1; echo "FRAMES EXIT $?" >> $L; tail -1 ../wreck/arena-frames-20.log >> $L
rm -rf /tmp/same/wreck-head50 /tmp/same/head50-live
node pipeline/change002/c8-boss-same.mjs --only draw --out /tmp/same/wreck-head50 > ../wreck/boss-draw-20.log 2>&1; echo "DRAW EXIT $?" >> $L
mkdir -p /tmp/same/head50-live; cp /tmp/same/wreck-head50/live-*.png /tmp/same/head50-live/
node pipeline/change002/c8-boss-same.mjs --only cmp --out /tmp/same/head50-live --against /tmp/same/ee-live > ../wreck/boss-cmp-20.log 2>&1; echo "GUARD EXIT $?" >> $L; tail -1 ../wreck/boss-cmp-20.log >> $L
rm -rf /tmp/same/wreck-head50
echo "END dirty=$(git status --short | wc -l) $(date -u +%H:%M:%SZ)" >> $L
