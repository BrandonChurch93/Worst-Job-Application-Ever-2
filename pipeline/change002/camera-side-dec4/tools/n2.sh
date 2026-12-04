cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd156 /tmp/k1/sd157 /tmp/k1/sd158; mkdir -p /tmp/k1/sd156 /tmp/k1/sd157 /tmp/k1/sd158
node pipeline/change002/camera-frames.mjs --frames 9863,9864,9929,9930 --out /tmp/k1/sd156 --tier draft 2>&1 | grep "^frame"; echo "CUTS SCR EXIT ${PIPESTATUS[0]}"
echo "MID1 $(date -u +%H:%M:%SZ)"
sed -i "s/'pillar.3', 'shards'\] }/'pillar.3', 'shards'], sharp: [394, 88, 75], open: 0.3 }/" src/boss/finish/camera.ts; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 9900 --out /tmp/k1/sd157 --tier final 2>&1 | grep "^frame"; echo "B SCR EXIT ${PIPESTATUS[0]}"
echo "MID2 $(date -u +%H:%M:%SZ)"
sed -i "s/sharp: \[394, 88, 75\], open: 0.3 }/sharp: [284, 64, 70], open: 0.3 }/" src/boss/finish/camera.ts; git diff --stat | tail -1; git diff | grep '^+ ' | cut -c1-80,330-460
node pipeline/change002/camera-frames.mjs --frames 9900 --out /tmp/k1/sd158 --tier final 2>&1 | grep "^frame"; echo "C SCR EXIT ${PIPESTATUS[0]}"
git checkout HEAD -- src/boss/finish/camera.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
