cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd254; mkdir -p /tmp/k1/sd254
python3 /tmp/k1/place9c.py -170 14 -55 22 -125 12 30; echo "C28 EDIT EXIT $?"
python3 /tmp/k1/topr.py "row('zz-top3', 8683, 8732, { on: 'arrow', at: [245, 425], lift: 0, az: -90, el: 86, tall: 260, fov: 30, drop: 0 })" "row('zz-top4', 8230, 8270, { on: 'arrow', at: [225, 480], lift: 0, az: -90, el: 86, tall: 300, fov: 30, drop: 0 })"; echo "C28 TOPR EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8238,8241,8244,8247,8249,8250,8251,8253,8256,8262,8714,8715,8716,8717,8718 --out /tmp/k1/sd254 --tier draft > /tmp/k1/c28a.log 2>&1; echo "C28 TOPPV EXIT $?"
git checkout HEAD -- src; echo "C28 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C28 CHAIN DONE
