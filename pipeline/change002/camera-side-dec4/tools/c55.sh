cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/via9.py "$(cat /tmp/k1/c55.S)" "$(cat /tmp/k1/c55.E)" "$(cat /tmp/k1/c55.C)"; echo "C55 EDIT EXIT $?"
npx tsc --noEmit -p .; echo "C55 TSC EXIT $?"
rm -rf /tmp/k1/sd500 /tmp/k1/sd501 /tmp/k1/sd502; mkdir -p /tmp/k1/sd500 /tmp/k1/sd501 /tmp/k1/sd502
node pipeline/change002/zz-cuts.mjs --format preview --frames 8530,8540,8550 --out /tmp/k1/sd500 --tier draft > /tmp/k1/c55-pre.log 2>&1; echo "C55 PREVIEW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516 --out /tmp/k1/sd501 --tier draft > /tmp/k1/c55-hd.log 2>&1; echo "C55 HD DRAFT EXIT $?"
git diff > /tmp/k1/c55-scratch.diff
git checkout HEAD -- src; echo "C55 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C55 CHAIN DONE
