cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd35*; mkdir -p /tmp/k1/sd350
git checkout HEAD -- src; python3 /tmp/k1/place9h.py 195 495 -130 && python3 /tmp/k1/close9.py 80; echo "C39 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c39-tsc.log 2>&1; echo "C39 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8320,8356,8516,8620,8680 --out /tmp/k1/sd350 --tier draft > /tmp/k1/c39-a.log 2>&1; echo "C39 HD EXIT $?"
git diff > /tmp/k1/item9-trial5.diff
git checkout HEAD -- src; echo "C39 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C39 CHAIN DONE
