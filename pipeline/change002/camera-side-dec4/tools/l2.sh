cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/sd154 /tmp/k1/sd155; mkdir -p /tmp/k1/sd154 /tmp/k1/sd155
node pipeline/change002/camera-frames.mjs --frames 8420,8450,8480 --out /tmp/k1/sd154 --tier final 2>&1 | grep "^frame"; echo "AFTER SCR EXIT ${PIPESTATUS[0]}"
echo "MID $(date -u +%H:%M:%SZ)"
git apply -R /tmp/k1/lies-open.patch; echo "APPLY EXIT $?"
node pipeline/change002/camera-frames.mjs --frames 8450 --out /tmp/k1/sd155 --tier final 2>&1 | grep "^frame"; echo "BEFORE SCR EXIT ${PIPESTATUS[0]}"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE EXIT $?"
git status --short | grep -v '^??' | wc -l
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
