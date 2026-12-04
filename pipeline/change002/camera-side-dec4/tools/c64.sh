cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/trial14.S), $(cat /tmp/k1/trial14.E))" > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/o9a.py; echo "C64 EDIT EXIT $?"
git diff > /tmp/k1/c64-scratch.diff
grep -q "C64 EDIT EXIT 0" /tmp/k1/c64.log || { git checkout HEAD -- src; echo C64 STOPPED; echo C64 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd561 /tmp/k1/sd562 /tmp/k1/sd563; mkdir -p /tmp/k1/sd561
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8560,8600,8682 --out /tmp/k1/sd561 --tier draft > /tmp/k1/c64-hd.log 2>&1; echo "C64 HD DRAFT EXIT $?"
node pipeline/change002/zz-shadow.mjs --format hd --frames 8682 --rules effects,cursor,rest --out /tmp/k1/sd562 > /tmp/k1/c64-shadow.log 2>&1; echo "C64 SHADOW EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8516 --names true --off arena-wreck,arena-wounds,arena-slab-bodies,arena-lava,arena --out /tmp/k1/sd563 > /tmp/k1/c64-off.log 2>&1; echo "C64 OFF EXIT $?"
git checkout HEAD -- src; echo "C64 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C64 CHAIN DONE
