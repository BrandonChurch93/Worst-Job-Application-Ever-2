cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/via9.py "$(cat /tmp/k1/c54.S)" "$(cat /tmp/k1/c54.E)" "$(cat /tmp/k1/c54.C)"; echo "C54 EDIT EXIT $?"
npx tsc --noEmit -p .; echo "C54 TSC EXIT $?"
rm -rf /tmp/k1/sd490 /tmp/k1/sd491 /tmp/k1/sd492; mkdir -p /tmp/k1/sd490 /tmp/k1/sd491 /tmp/k1/sd492
node pipeline/change002/zz-cuts.mjs --format preview --frames 8540,8580,8640,8682,8683 --out /tmp/k1/sd490 --tier draft > /tmp/k1/c54-pre.log 2>&1; echo "C54 PREVIEW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8560,8600,8682 --out /tmp/k1/sd491 --tier draft > /tmp/k1/c54-hd.log 2>&1; echo "C54 HD DRAFT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8600 --out /tmp/k1/sd492 --tier review > /tmp/k1/c54-rev.log 2>&1; echo "C54 HD REVIEW EXIT $?"
git diff > /tmp/k1/c54-scratch.diff
git checkout HEAD -- src; echo "C54 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C54 CHAIN DONE
