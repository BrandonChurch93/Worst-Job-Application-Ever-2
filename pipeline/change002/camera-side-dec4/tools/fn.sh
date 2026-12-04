cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/sd152 /tmp/k1/sd153; mkdir -p /tmp/k1/sd152 /tmp/k1/sd153
node pipeline/change002/camera-frames.mjs --frames 9870,9900,9929 --out /tmp/k1/sd152 --tier final 2>&1 | grep "^frame"; echo "NEAR SCR EXIT ${PIPESTATUS[0]}"
echo "MID $(date -u +%H:%M:%SZ)"
git checkout 762d1e94 -- src/boss/finish/camera.ts; echo "CO EXIT $?"
node pipeline/change002/camera-frames.mjs --frames 9870,9900,9929 --out /tmp/k1/sd153 --tier final 2>&1 | grep "^frame"; echo "FAR SCR EXIT ${PIPESTATUS[0]}"
git checkout HEAD -- src/boss/finish/camera.ts; echo "RESTORE EXIT $?"
git status --short | grep -v '^??' | wc -l
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
