cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd235 /tmp/k1/sd236 /tmp/k1/sd237 /tmp/k1/sd238; mkdir -p /tmp/k1/sd235 /tmp/k1/sd236 /tmp/k1/sd237 /tmp/k1/sd238
python3 /tmp/k1/topr.py "row('zz-top', 8400, 8401, { on: 'arrow', lift: 0, az: -90, el: 86, tall: 240, fov: 30, drop: 0 })" "row('zz-top2', 8620, 8621, { on: 'arrow', lift: 0, az: -90, el: 86, tall: 240, fov: 30, drop: 0 })"; echo "C22 TOPR EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8400,8620 --out /tmp/k1/sd236 --tier draft > /tmp/k1/c22b.log 2>&1; echo "C22 TOP EXIT $?"
git checkout HEAD -- src; echo "C22 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd235 --tier draft > /tmp/k1/c22a.log 2>&1; echo "C22 HD EXIT $?"
git checkout -q --detach b1c790b8; echo "C22 CHECKOUT 14 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10106 --out /tmp/k1/sd237 --tier draft > /tmp/k1/c22c.log 2>&1; echo "C22 J14 EXIT $?"
git checkout -q --detach cb4be3a6; echo "C22 CHECKOUT 15 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10106 --out /tmp/k1/sd238 --tier draft > /tmp/k1/c22d.log 2>&1; echo "C22 J15 EXIT $?"
git checkout -q scratch/j21; echo "C22 CHECKOUT J21 EXIT $? $(git rev-parse --short=8 HEAD) $(git branch --show-current)"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C22 CHAIN DONE
