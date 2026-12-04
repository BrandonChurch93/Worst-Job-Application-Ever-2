cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 "row('beaten', CUE.HOLD, CUE.TURN, $(cat /tmp/k1/c60.S), $(cat /tmp/k1/c60.E))" > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/hook9.py && python3 /tmp/k1/o9a.py; echo "C61 EDIT EXIT $?"
npx tsc --noEmit -p .; T=$?; echo "C61 TSC EXIT $T"; grep -q "C61 EDIT EXIT 0" /tmp/k1/c61.log || { git checkout HEAD -- src; echo C61 STOPPED; echo C61 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd540 /tmp/k1/sd541; mkdir -p /tmp/k1/sd540 /tmp/k1/sd541
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c61.json --out /tmp/k1/sd540 --tier draft > /tmp/k1/c61-pre.log 2>&1; echo "C61 PREVIEW EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8560 --names true --off arena-wounds,wounds-slab-7 --out /tmp/k1/sd541 > /tmp/k1/c61-off.log 2>&1; echo "C61 OFF EXIT $?"
git checkout HEAD -- src; echo "C61 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C61 CHAIN DONE
