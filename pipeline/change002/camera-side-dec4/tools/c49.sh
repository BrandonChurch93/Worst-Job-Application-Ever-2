cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd44*; mkdir -p /tmp/k1/sd440 /tmp/k1/sd441
git checkout HEAD -- src; python3 /tmp/k1/place9k.py 195 495 "row('beaten', CUE.HOLD, CUE.TURN, { on: 'arrow', at: [192, 516], lift: 18, az: -167, el: 30.5, tall: 105, fov: 24, drop: 0.06, open: 0.6 }, { on: 'arrow', at: [172.5, 506], lift: 18, az: -179.6, el: 21.4, tall: 68, fov: 24, drop: 0.06, open: 0.6 })" && python3 /tmp/k1/close9.py 80; echo "C49 EDIT EXIT $?"
git diff > /tmp/k1/item9-trial11.diff
python3 /tmp/k1/o9a.py; echo "C49 HOOK EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c49-tsc.log 2>&1; echo "C49 TSC EXIT $?"
node pipeline/change002/zz-lamps.mjs --format preview --frames 8341,8491 > /tmp/k1/c49-l.log 2>&1; echo "C49 LAMPS EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8600,8682 --out /tmp/k1/sd441 --tier draft > /tmp/k1/c49-b.log 2>&1; echo "C49 HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8317,8332,8347,8362,8377,8392,8407,8422,8437,8452,8467,8482,8497,8512,8515 --out /tmp/k1/sd440 --tier draft > /tmp/k1/c49-a.log 2>&1; echo "C49 PREVIEW EXIT $?"
git checkout HEAD -- src; echo "C49 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C49 CHAIN DONE
