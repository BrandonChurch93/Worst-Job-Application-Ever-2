cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/c59.S), $(cat /tmp/k1/c59.E))" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C59 EDIT EXIT $?"
npx tsc --noEmit -p .; T=$?; echo "C59 TSC EXIT $T"; grep -q "C59 EDIT EXIT 0" /tmp/k1/c59.log || { git checkout HEAD -- src; echo C59 STOPPED; echo C59 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd520; mkdir -p /tmp/k1/sd520
node pipeline/change002/zz-cuts.mjs --format preview --frames 8515,8516,8530,8545,8560,8580,8600,8620,8640,8682,8683 --out /tmp/k1/sd520 --tier draft > /tmp/k1/c59-pre.log 2>&1; echo "C59 PREVIEW EXIT $?"
git diff > /tmp/k1/c59-scratch.diff
git checkout HEAD -- src; echo "C59 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C59 CHAIN DONE
