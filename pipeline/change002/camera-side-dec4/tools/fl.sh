cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
for d in fa fb fc fd; do rm -rf /tmp/k1/$d; mkdir -p /tmp/k1/$d; done
node pipeline/change002/camera-frames.mjs --frames 8226,8244,8262,8500,8862 --out /tmp/k1/fa --tier draft 2>&1 | tail -1; echo "A EXIT ${PIPESTATUS[0]}"
node pipeline/change002/camera-frames.mjs --frames 8862 --out /tmp/k1/fb --tier draft 2>&1 | tail -1; echo "B EXIT ${PIPESTATUS[0]}"
sed -i 's/on: true, bar: false, kept/on: true, bar: true, kept/' src/boss/film/screen.ts
node pipeline/change002/camera-frames.mjs --frames 8226,8244,8262,8500,8862 --out /tmp/k1/fc --tier draft 2>&1 | tail -1; echo "C EXIT ${PIPESTATUS[0]}"
node pipeline/change002/camera-frames.mjs --frames 8862 --out /tmp/k1/fd --tier draft 2>&1 | tail -1; echo "D EXIT ${PIPESTATUS[0]}"
git checkout src/boss/film/screen.ts
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
