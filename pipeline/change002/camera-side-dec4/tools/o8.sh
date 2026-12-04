cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
node tools/boss-video.mjs > /tmp/k1/o8v.log 2>&1; echo "EXIT boss-video $?"
git diff --stat -- src/pages/step4/video/ | tail -4
git diff -- src/pages/step4/video/manifest.json > /tmp/k1/record-move.patch; wc -l /tmp/k1/record-move.patch
git diff -- src/pages/step4/video/ > /tmp/k1/record-move-all.patch
git checkout -- src/pages/step4/video/; echo "RESTORE VIDEO EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"; git status --short | grep -v zz- | head
echo "MID $(date -u +%H:%M:%SZ)"
rm -rf /tmp/k1/sd171; mkdir -p /tmp/k1/sd171
node pipeline/change002/camera-frames.mjs --frames 9305,9306,9307 --out /tmp/k1/sd171 --tier final > /tmp/k1/o8a.log 2>&1; echo "9306 HD FINAL EXIT $?"; grep "^frame" /tmp/k1/o8a.log
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo O8 CHAIN DONE
