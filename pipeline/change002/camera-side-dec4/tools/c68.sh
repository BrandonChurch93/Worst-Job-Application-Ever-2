cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/trial15.S), $(cat /tmp/k1/trial15.E))" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C68 EDIT EXIT $?"
git diff > /tmp/k1/c68-scratch.diff
grep -q "C68 EDIT EXIT 0" /tmp/k1/c68.log || { git checkout HEAD -- src; echo C68 STOPPED; echo C68 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd601; mkdir -p /tmp/k1/sd601
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8528,8540,8552,8564,8576,8588,8600,8612,8624,8636,8648,8660,8672,8682 --out /tmp/k1/sd601 --tier draft > /tmp/k1/c68-hd.log 2>&1; echo "C68 PREVIEW DRAFT EXIT $?"
git checkout HEAD -- src; echo "C68 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C68 CHAIN DONE
