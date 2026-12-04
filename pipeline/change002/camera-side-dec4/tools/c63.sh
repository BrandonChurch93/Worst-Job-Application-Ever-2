cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/c63.S), $(cat /tmp/k1/c63.E))" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C63 EDIT EXIT $?"
npx tsc --noEmit -p .; T=$?; echo "C63 TSC EXIT $T"; grep -q "C63 EDIT EXIT 0" /tmp/k1/c63.log || { git checkout HEAD -- src; echo C63 STOPPED; echo C63 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd550 /tmp/k1/sd551; mkdir -p /tmp/k1/sd550
node pipeline/change002/zz-cuts.mjs --format preview --frames 8515,8516,8560,8600,8682,8683 --out /tmp/k1/sd550 --tier draft > /tmp/k1/c63-pre.log 2>&1; echo "C63 PREVIEW EXIT $?"
mkdir -p /tmp/k1/sd551; node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8560,8600,8682 --out /tmp/k1/sd551 --tier draft > /tmp/k1/c63-hd.log 2>&1; echo "C63 HD DRAFT EXIT $?"
git diff > /tmp/k1/c63-scratch.diff
python3 /tmp/k1/o9a.py; echo "C63 HOOK EXIT $?"
rm -rf /tmp/k1/sd552; node pipeline/change002/zz-off.mjs --format preview --frames 8560 --off arena,beyond,boss-look1,boss-button,arena-finish,finish-quake,key,dome --out /tmp/k1/sd552 > /tmp/k1/c63-off.log 2>&1; echo "C63 OFF EXIT $?"
git checkout HEAD -- src; echo "C63 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C63 CHAIN DONE
