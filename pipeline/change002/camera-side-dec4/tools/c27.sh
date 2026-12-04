cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in 250 251 252 253; do rm -rf /tmp/k1/sd$d; mkdir -p /tmp/k1/sd$d; done
python3 /tmp/k1/place9c.py -170 14 -55 22 -125 12 30; echo "C27 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c27t.log 2>&1; echo "C27 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd250 --tier draft > /tmp/k1/c27a.log 2>&1; echo "C27 HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8250,8262,8300,8320,8356,8357,8515,8516,8560,8680,8683 --out /tmp/k1/sd251 --tier draft > /tmp/k1/c27b.log 2>&1; echo "C27 PV EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top', 8400, 8401, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })" "row('zz-top2', 8620, 8621, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })" "row('zz-top3', 8683, 8732, { on: 'arrow', at: [245, 425], lift: 0, az: -90, el: 86, tall: 260, fov: 30, drop: 0 })"; echo "C27 TOPR EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd252 --tier draft > /tmp/k1/c27c.log 2>&1; echo "C27 TOPHD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8683,8689,8693,8697,8701,8705,8709,8713,8719,8725 --out /tmp/k1/sd253 --tier draft > /tmp/k1/c27d.log 2>&1; echo "C27 TOPPV EXIT $?"
git checkout HEAD -- src; echo "C27 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C27 CHAIN DONE
