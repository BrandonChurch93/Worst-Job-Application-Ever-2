cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd164 /tmp/k1/sd165 /tmp/k1/sd166 /tmp/k1/sd167; mkdir -p /tmp/k1/sd164 /tmp/k1/sd165 /tmp/k1/sd166 /tmp/k1/sd167
node pipeline/change002/camera-frames.mjs --frames 10120,10250 --out /tmp/k1/sd165 --tier draft > /tmp/k1/o3a.log 2>&1; echo "TAIL DRAFT EXIT $?"; grep "^frame" /tmp/k1/o3a.log
node pipeline/change002/zz-cuts.mjs --frames 9157,9158,9159,9666,9667,9668,9780,9781,9782,9837,9838,9839,9863,9864,9865,9929,9930,9931 --out /tmp/k1/sd164 --tier final --format preview > /tmp/k1/o3b.log 2>&1; echo "CUTS PREVIEW FINAL EXIT $?"; grep "^frame" /tmp/k1/o3b.log
echo "MID1 $(date -u +%H:%M:%SZ)"
sed -i "s/'pillar.3', 'shards'\] }/'pillar.3', 'shards'], sharp: [394, 88, 75], open: 0.3 }/" src/boss/finish/camera.ts; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 9863,9864,9866,9928,9929 --out /tmp/k1/sd166 --tier final > /tmp/k1/o3c.log 2>&1; echo "B FINAL EXIT $?"; grep "^frame" /tmp/k1/o3c.log
echo "MID2 $(date -u +%H:%M:%SZ)"
sed -i "s/sharp: \[394, 88, 75\], open: 0.3 }/sharp: [394, 88, 75], open: 0.2 }/" src/boss/finish/camera.ts; git diff --stat | tail -1; git diff | grep -c "open: 0.2 }"
node pipeline/change002/camera-frames.mjs --frames 9900 --out /tmp/k1/sd167 --tier final > /tmp/k1/o3d.log 2>&1; echo "OPEN02 FINAL EXIT $?"; grep "^frame" /tmp/k1/o3d.log
git checkout HEAD -- src/boss/finish/camera.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
