#!/bin/bash
cd /home/user/workspace/wja-scratch/c8/wreck-wt
L=../wreck/guard19.log; : > $L
echo "HEAD $(git rev-parse HEAD) dirty=$(git status --short | wc -l)" >> $L
npx vitest run tests/c8-wounds.test.ts tests/c8-wounds-furrow.test.ts tests/b-camera.test.ts tests/k-film-path.test.ts > /tmp/vt.log 2>&1; echo "VITEST EXIT $?" >> $L
node pipeline/change002/c8s-arena-frames.mjs --base /home/user/workspace/wja-merge > ../wreck/arena-frames-19.log 2>&1; echo "FRAMES EXIT $?" >> $L; tail -1 ../wreck/arena-frames-19.log >> $L
rm -rf /tmp/same/wreck-head19 /tmp/same/head19-live
node pipeline/change002/c8-boss-same.mjs --only draw --out /tmp/same/wreck-head19 > ../wreck/boss-draw-19.log 2>&1; echo "DRAW EXIT $?" >> $L
mkdir -p /tmp/same/head19-live; cp /tmp/same/wreck-head19/live-*.png /tmp/same/head19-live/
node pipeline/change002/c8-boss-same.mjs --only cmp --out /tmp/same/head19-live --against /tmp/same/ee-live > ../wreck/boss-cmp-19.log 2>&1; echo "GUARD EXIT $?" >> $L; tail -1 ../wreck/boss-cmp-19.log >> $L
rm -rf /tmp/same/wreck-head19
echo "END dirty=$(git status --short | wc -l) $(date -u +%H:%M:%SZ)" >> $L
