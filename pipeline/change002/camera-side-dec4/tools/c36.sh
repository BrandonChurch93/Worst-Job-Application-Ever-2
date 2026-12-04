cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd310; mkdir -p /tmp/k1/sd310
git checkout HEAD -- src; python3 /tmp/k1/place9g.py 195 495; python3 /tmp/k1/close9.py 80; echo "C36 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c36-tsc.log 2>&1; echo "C36 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620,8680,8700 --out /tmp/k1/sd310 --tier draft > /tmp/k1/c36-a.log 2>&1; echo "C36 HD FILM EXIT $?"
git diff > /tmp/k1/item9-trial4.diff
git checkout HEAD -- src; echo "C36 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C36 CHAIN DONE
