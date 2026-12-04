cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd160 /tmp/k1/sd161 /tmp/k1/sd162 /tmp/k1/sd163; mkdir -p /tmp/k1/sd160 /tmp/k1/sd161 /tmp/k1/sd162 /tmp/k1/sd163
node pipeline/change002/camera-frames.mjs --frames 8075,8076,8082,8087,8088 --out /tmp/k1/sd160 --tier draft 2>&1 | grep "^frame"; echo "BEFORE DRAFT EXIT ${PIPESTATUS[0]}"
node pipeline/change002/camera-frames.mjs --frames 8076 --out /tmp/k1/sd161 --tier final 2>&1 | grep "^frame"; echo "BEFORE FINAL EXIT ${PIPESTATUS[0]}"
echo "MID1 $(date -u +%H:%M:%SZ)"
node pipeline/change002/zz-cuts.mjs --frames 8075,8076,8077 --out /tmp/k1/sd162 --tier final --format preview 2>&1 | grep "^frame"; echo "PREVIEW FINAL EXIT ${PIPESTATUS[0]}"
echo "MID2 $(date -u +%H:%M:%SZ)"
python3 /tmp/k1/o1edit.py; echo "EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 8076 --out /tmp/k1/sd163 --tier final 2>&1 | grep "^frame"; echo "AFTER FINAL EXIT ${PIPESTATUS[0]}"
node pipeline/change002/camera-frames.mjs --frames 8075,8082,8087,8088 --out /tmp/k1/sd163 --name d --tier draft 2>&1 | grep "^frame"; echo "AFTER DRAFT EXIT ${PIPESTATUS[0]}"
git diff > /tmp/k1/label-out.patch
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
