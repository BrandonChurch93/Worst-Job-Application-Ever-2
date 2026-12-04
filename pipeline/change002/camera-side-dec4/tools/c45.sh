cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd40*; mkdir -p /tmp/k1/sd400 /tmp/k1/sd401
git checkout HEAD -- src; python3 /tmp/k1/place9i.py 195 495 -130 && python3 /tmp/k1/close9.py 80; echo "C45 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c45-tsc.log 2>&1; echo "C45 TSC EXIT $?"
git diff > /tmp/k1/item9-trial9.diff
node pipeline/change002/zz-cuts.mjs --format hd --frames 8320,8356,8400 --out /tmp/k1/sd401 --tier draft > /tmp/k1/c45-b.log 2>&1; echo "C45 HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8251,8281,8311,8316,8317,8341,8356,8357,8371,8401,8431,8461,8491,8515,8516,8521,8551,8581,8611,8641,8671,8682,8683,8688,8701,8706,8707,8713 --out /tmp/k1/sd400 --tier draft > /tmp/k1/c45-a.log 2>&1; echo "C45 PREVIEW EXIT $?"
git checkout HEAD -- src; echo "C45 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C45 CHAIN DONE
