cd /home/user/workspace/wja
echo "START $(git rev-parse --short=8 HEAD)"
sed -i "s/sharp: \[392, 92, 40\], open: 0.3, glass: 0.25, fade: \['pane.1'\] },/sharp: [392, 92, 40], open: 0.3, glass: 0.25, fade: ['pane.1', 'shards'] },/" src/boss/finish/camera.ts; git diff --stat | tail -1
rm -rf /tmp/k1/s1; mkdir -p /tmp/k1/s1; node pipeline/change002/camera-frames.mjs --frames 9950,10064,10065 --out /tmp/k1/s1 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
git checkout src/boss/finish/camera.ts; git status --short | grep -v "^??"
rm -rf /tmp/k1/s0; mkdir -p /tmp/k1/s0; node pipeline/change002/camera-frames.mjs --frames 9950 --out /tmp/k1/s0 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
echo CHAIN DONE
