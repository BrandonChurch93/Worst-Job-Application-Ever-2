cd /tmp/joinwt
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/p0 /tmp/k1/p1; mkdir -p /tmp/k1/p0 /tmp/k1/p1
node pipeline/change002/camera-frames.mjs --frames 9862 --out /tmp/k1/p0 --tier draft 2>&1 | tail -1; echo "P0 EXIT ${PIPESTATUS[0]}"
sed -i "/name: 'behind'/s/fade: \['pane.0'\]/fade: ['pane.0', 'pane.1']/" src/boss/finish/camera.ts
git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 9862 --out /tmp/k1/p1 --tier draft 2>&1 | tail -1; echo "P1 EXIT ${PIPESTATUS[0]}"
git checkout src/boss/finish/camera.ts; echo "RESTORE EXIT $?"; git status --short | grep -v '^??' | wc -l
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
