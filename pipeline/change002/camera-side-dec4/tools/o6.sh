cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd169 /tmp/k1/sd164; mkdir -p /tmp/k1/sd169 /tmp/k1/sd164
node pipeline/change002/camera-frames.mjs --frames 9305,9306,9307 --out /tmp/k1/sd169 --tier draft > /tmp/k1/o6a.log 2>&1; echo "9306 DRAFT EXIT $?"; grep "^frame" /tmp/k1/o6a.log
node pipeline/change002/zz-cuts.mjs --frames 9306,9157,9158,9159,9666,9667,9668,9780,9781,9782,9837,9838,9839,9863,9864,9865,9929,9930,9931 --out /tmp/k1/sd164 --tier final --format preview > /tmp/k1/o6b.log 2>&1; echo "CUTS PREVIEW FINAL EXIT $?"; grep "^frame" /tmp/k1/o6b.log
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
