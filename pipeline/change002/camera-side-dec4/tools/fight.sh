cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf /tmp/k1/fg; mkdir -p /tmp/k1/fg
for L in up over tilt; do
  node pipeline/change002/camera-frames.mjs --frames 8900,9189,9327,9480 --out /tmp/k1/fg --tier draft --name $L --cam "{\"lens\":\"$L\"}" 2>&1 | tail -6; echo "SCR $L EXIT ${PIPESTATUS[0]}"
done
node pipeline/change002/camera-frames.mjs --frames 8900,9189,9327,9480 --out /tmp/k1/fg --tier draft --name down 2>&1 | tail -6; echo "SCR down EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
