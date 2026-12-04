cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in 259 260 261 262; do rm -rf /tmp/k1/sd$d; mkdir -p /tmp/k1/sd$d; done
python3 /tmp/k1/place9e.py; echo "C31 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c31t.log 2>&1; echo "C31 TSC EXIT $?"
git diff > /tmp/k1/item9-trial2.diff
node pipeline/change002/zz-cuts.mjs --format preview --frames 8262,8300,8320,8356,8357,8450,8515,8516,8560,8620,8680,8683,8689,8695,8701,8707,8709,8711,8713,8715,8717,8719 --out /tmp/k1/sd259 --tier draft > /tmp/k1/c31a.log 2>&1; echo "C31 PV EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd260 --tier draft > /tmp/k1/c31b.log 2>&1; echo "C31 HD EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top', 8262, 8263, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })" "row('zz-top1', 8400, 8401, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })" "row('zz-top2', 8620, 8621, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })"; echo "C31 TOPR EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd261 --tier draft > /tmp/k1/c31c.log 2>&1; echo "C31 TOPHD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8262 --out /tmp/k1/sd262 --tier draft > /tmp/k1/c31d.log 2>&1; echo "C31 TOPPV EXIT $?"
git checkout HEAD -- src; echo "C31 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C31 CHAIN DONE
