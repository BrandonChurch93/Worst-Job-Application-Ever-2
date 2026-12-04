cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
R="a: { at: [262, 70, 56], az: -75, el: 27, tall: 385, fov: 50 }, tilt: 2, swing: 0.2"
git checkout -q src/boss/finish/camera.ts; python3 /tmp/k1/way2.py /tmp/k1/n5a.txt "$R"
rm -rf /tmp/k1/sd121; mkdir -p /tmp/k1/sd121
node pipeline/change002/camera-frames.mjs --frames 9838,9842,9846,9850,9858,9935 --out /tmp/k1/sd121 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
git checkout -q src/boss/finish/camera.ts; python3 /tmp/k1/way2.py /tmp/k1/n5b.txt "$R"
rm -rf /tmp/k1/sd122; mkdir -p /tmp/k1/sd122
node pipeline/change002/camera-frames.mjs --frames 9842,9850 --out /tmp/k1/sd122 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
git checkout -q src/boss/finish/camera.ts
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
