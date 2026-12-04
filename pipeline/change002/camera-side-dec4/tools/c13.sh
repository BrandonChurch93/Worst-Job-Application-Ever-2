cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }"
rm -rf /tmp/k1/sd203 /tmp/k1/sd204 /tmp/k1/sd205; mkdir -p /tmp/k1/sd203 /tmp/k1/sd204 /tmp/k1/sd205
git apply /tmp/k1/press-BM-draft1.patch; echo "C13 PATCH EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10299,10315,10399 --out /tmp/k1/sd203 --tier draft > /tmp/k1/c13a.log 2>&1; echo "C13 ASIS EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C13 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10354,10366,10399,10400 --out /tmp/k1/sd204 --tier draft > /tmp/k1/c13b.log 2>&1; echo "C13 ROW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 10358,10370,10374,10380,10390 --out /tmp/k1/sd205 --tier draft > /tmp/k1/c13c.log 2>&1; echo "C13 HD EXIT $?"
git checkout HEAD -- src; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C13 CHAIN DONE
