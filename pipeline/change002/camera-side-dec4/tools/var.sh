cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
git checkout -q src/boss/finish/camera.ts; python3 /tmp/k1/way2.py /tmp/k1/near2.txt "a: { at: [392, 92, 85], az: -72, el: 21, tall: 500, fov: 50 }, tilt: 2, swing: 0.2"
rm -rf /tmp/k1/sd116; mkdir -p /tmp/k1/sd116
node pipeline/change002/camera-frames.mjs --frames 9785,9838,9845,9858,9935,9945 --out /tmp/k1/sd116 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
git checkout -q src/boss/finish/camera.ts; python3 /tmp/k1/way2.py /tmp/k1/near3.txt "a: { at: [392, 92, 60], az: -72, el: 27, tall: 500, fov: 50 }, tilt: 2, swing: 0.2"
rm -rf /tmp/k1/sd117; mkdir -p /tmp/k1/sd117
node pipeline/change002/camera-frames.mjs --frames 9785,9838,9845,9858,9935,9945 --out /tmp/k1/sd117 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]}"
git checkout -q src/boss/finish/camera.ts
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
