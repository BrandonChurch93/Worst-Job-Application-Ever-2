cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd41*; mkdir -p /tmp/k1/sd410 /tmp/k1/sd411
git checkout HEAD -- src; python3 /tmp/k1/place9j.py 195 495 -130 && python3 /tmp/k1/close9.py 80; echo "C46 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c46-tsc.log 2>&1; echo "C46 TSC EXIT $?"
git diff > /tmp/k1/item9-trial10.diff
node pipeline/change002/zz-cuts.mjs --format preview --frames 8317,8340,8345,8350,8355,8356,8357,8360,8365,8370,8375,8401,8431,8461,8491,8515 --out /tmp/k1/sd410 --tier draft > /tmp/k1/c46-a.log 2>&1; echo "C46 PREVIEW EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8491 --out /tmp/k1/sd411 --names true > /tmp/k1/c46-n.log 2>&1; echo "C46 NAMES EXIT $?"
git checkout HEAD -- src; echo "C46 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C46 CHAIN DONE
