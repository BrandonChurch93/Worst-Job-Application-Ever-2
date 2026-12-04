cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/c60.S), $(cat /tmp/k1/c60.E))" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C60 EDIT EXIT $?"
npx tsc --noEmit -p .; T=$?; echo "C60 TSC EXIT $T"; grep -q "C60 EDIT EXIT 0" /tmp/k1/c60.log || { git checkout HEAD -- src; echo C60 STOPPED; echo C60 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd530 /tmp/k1/sd531; mkdir -p /tmp/k1/sd530
node pipeline/change002/zz-cuts.mjs --format preview --frames 8515,8516,8530,8545,8560,8580,8600,8620,8640,8682,8683 --out /tmp/k1/sd530 --tier draft > /tmp/k1/c60-pre.log 2>&1; echo "C60 PREVIEW EXIT $?"
mkdir -p /tmp/k1/sd531; node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8560,8600,8682 --out /tmp/k1/sd531 --tier draft > /tmp/k1/c60-hd.log 2>&1; echo "C60 HD DRAFT EXIT $?"
git diff > /tmp/k1/c60-scratch.diff
git checkout HEAD -- src; echo "C60 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C60 CHAIN DONE
