cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd290 /tmp/k1/sd291 /tmp/k1/sd292 /tmp/k1/sd293; mkdir -p /tmp/k1/sd290 /tmp/k1/sd291 /tmp/k1/sd292 /tmp/k1/sd293
P="{ on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 }"
git checkout HEAD -- src; python3 /tmp/k1/place9e.py; python3 /tmp/k1/close9.py 80; echo "C34 EDIT A EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8714,8717,8721 --out /tmp/k1/sd290 --tier draft > /tmp/k1/c34-a.log 2>&1; echo "C34 HD RISE EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top4', 8683, 8730, $P)"; node pipeline/change002/zz-cuts.mjs --format hd --frames 8721 --out /tmp/k1/sd291 --tier draft > /tmp/k1/c34-b.log 2>&1; echo "C34 HD RISE TOP EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9f.py 195 495; python3 /tmp/k1/close9.py 80; echo "C34 EDIT B EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8262,8320,8356,8400,8515,8516,8620,8680,8689,8707 --out /tmp/k1/sd292 --tier draft > /tmp/k1/c34-c.log 2>&1; echo "C34 PV PLACE EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top1', 8230, 8260, $P)" "row('zz-top2', 8400, 8401, $P)" "row('zz-top3', 8620, 8621, $P)"; node pipeline/change002/zz-cuts.mjs --format preview --frames 8246,8250,8251,8400,8620 --out /tmp/k1/sd293 --tier draft > /tmp/k1/c34-d.log 2>&1; echo "C34 PV PLACE TOP EXIT $?"
git checkout HEAD -- src; echo "C34 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C34 CHAIN DONE
