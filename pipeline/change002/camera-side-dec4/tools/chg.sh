cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/sd70 /tmp/k1/sd71; mkdir -p /tmp/k1/sd70 /tmp/k1/sd71
node pipeline/change002/camera-frames.mjs --frames 9700,9740,9755 --out /tmp/k1/sd70 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} new"
sed -i 's/^const FAR = 2$/const FAR = 1/' src/boss/finish/camera.ts
node pipeline/change002/camera-frames.mjs --frames 9700,9740,9755 --out /tmp/k1/sd71 --tier draft 2>&1 | tail -1; echo "SCR EXIT ${PIPESTATUS[0]} old"
sed -i 's/^const FAR = 1$/const FAR = 2/' src/boss/finish/camera.ts
grep -c "^const FAR = 2$" src/boss/finish/camera.ts
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
