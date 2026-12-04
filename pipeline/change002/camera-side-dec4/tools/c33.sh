cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd280 /tmp/k1/sd281 /tmp/k1/sd282 /tmp/k1/sd283; mkdir -p /tmp/k1/sd280 /tmp/k1/sd281 /tmp/k1/sd282 /tmp/k1/sd283
git checkout HEAD -- src; python3 /tmp/k1/place9e.py; python3 /tmp/k1/close9.py 80; echo "C33 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620,8262,8320,8516,8689,8701,8707 --out /tmp/k1/sd280 --tier draft > /tmp/k1/c33-a.log 2>&1; echo "C33 HD FILM EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8356,8357,8515,8680,8683,8703,8705,8706,8707,8708,8709,8710,8711,8712,8713,8714,8715,8716,8717,8718,8719 --out /tmp/k1/sd282 --tier draft > /tmp/k1/c33-c.log 2>&1; echo "C33 PV FILM EXIT $?"
P="{ on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 }"
python3 /tmp/k1/topr.py "row('zz-top1', 8230, 8260, $P)" "row('zz-top2', 8400, 8401, $P)" "row('zz-top3', 8620, 8621, $P)" "row('zz-top4', 8683, 8730, $P)"; echo "C33 TOP EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd281 --tier draft > /tmp/k1/c33-b.log 2>&1; echo "C33 HD TOP EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8238,8242,8246,8248,8249,8250,8251,8252,8253,8256,8689,8695,8701,8703,8705,8707,8709,8711,8713,8715,8717,8719,8721,8725 --out /tmp/k1/sd283 --tier draft > /tmp/k1/c33-d.log 2>&1; echo "C33 PV TOP EXIT $?"
git checkout HEAD -- src; echo "C33 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C33 CHAIN DONE
