cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/trial15.S), $(cat /tmp/k1/trial15.E))" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C65 EDIT EXIT $?"
git diff > /tmp/k1/c65-scratch.diff
grep -q "C65 EDIT EXIT 0" /tmp/k1/c65.log || { git checkout HEAD -- src; echo C65 STOPPED; echo C65 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd571; mkdir -p /tmp/k1/sd571
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8560,8600,8682 --out /tmp/k1/sd571 --tier draft > /tmp/k1/c65-hd.log 2>&1; echo "C65 HD DRAFT EXIT $?"
git checkout HEAD -- src; echo "C65 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C65 CHAIN DONE
