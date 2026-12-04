cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd300 /tmp/k1/sd301; mkdir -p /tmp/k1/sd300 /tmp/k1/sd301
P="{ on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 }"
git checkout HEAD -- src; python3 /tmp/k1/place9f.py 195 495; python3 /tmp/k1/close9.py 80; echo "C35 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8320,8400,8516,8620,8680 --out /tmp/k1/sd300 --tier draft > /tmp/k1/c35-a.log 2>&1; echo "C35 HD FILM EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top2', 8400, 8401, $P)" "row('zz-top3', 8620, 8621, $P)"; node pipeline/change002/zz-cuts.mjs --format hd --frames 8400,8620 --out /tmp/k1/sd301 --tier draft > /tmp/k1/c35-b.log 2>&1; echo "C35 HD TOP EXIT $?"
git checkout HEAD -- src; echo "C35 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C35 CHAIN DONE
