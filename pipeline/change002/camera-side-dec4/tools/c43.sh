cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd39*; mkdir -p /tmp/k1/sd390 /tmp/k1/sd391
git checkout HEAD -- src; python3 /tmp/k1/place9i.py 195 495 -130 && python3 /tmp/k1/close9.py 80; echo "C43 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c43-tsc.log 2>&1; echo "C43 TSC EXIT $?"
git diff > /tmp/k1/item9-trial7.diff
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8620,8680 --out /tmp/k1/sd391 --tier draft > /tmp/k1/c43-b.log 2>&1; echo "C43 HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8515,8516,8521,8551,8581,8611,8620,8641,8671,8680,8682,8683 --out /tmp/k1/sd390 --tier draft > /tmp/k1/c43-a.log 2>&1; echo "C43 PREVIEW EXIT $?"
git checkout HEAD -- src; echo "C43 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C43 CHAIN DONE
