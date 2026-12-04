cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd166 /tmp/k1/sd167 /tmp/k1/sd170; mkdir -p /tmp/k1/sd166 /tmp/k1/sd167 /tmp/k1/sd170
node pipeline/change002/camera-frames.mjs --frames 9905,9910,9915,9920,9925 --out /tmp/k1/sd170 --tier draft > /tmp/k1/o7a.log 2>&1; echo "WEDGES DRAFT EXIT $?"; grep "^frame" /tmp/k1/o7a.log
sed -i "s/'pillar.3', 'shards'\] }/'pillar.3', 'shards'], sharp: [394, 88, 75], open: 0.3 }/" src/boss/finish/camera.ts; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 9866,9928,9863,9864,9929 --out /tmp/k1/sd166 --tier final > /tmp/k1/o7c.log 2>&1; echo "B FINAL EXIT $?"; grep "^frame" /tmp/k1/o7c.log
echo "MID2 $(date -u +%H:%M:%SZ)"
sed -i "s/sharp: \[394, 88, 75\], open: 0.3 }/sharp: [394, 88, 75], open: 0.2 }/" src/boss/finish/camera.ts; git diff --stat | tail -1; git diff | grep -c "open: 0.2 }"
node pipeline/change002/camera-frames.mjs --frames 9900 --out /tmp/k1/sd167 --tier final > /tmp/k1/o7d.log 2>&1; echo "OPEN02 FINAL EXIT $?"; grep "^frame" /tmp/k1/o7d.log
git checkout HEAD -- src/boss/finish/camera.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo O7 CHAIN DONE
