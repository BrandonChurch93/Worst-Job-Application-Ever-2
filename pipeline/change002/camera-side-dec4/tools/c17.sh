cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.14, open: 0.35 }"
rm -rf /tmp/k1/sd211 /tmp/k1/sd212; mkdir -p /tmp/k1/sd211 /tmp/k1/sd212
git apply /tmp/k1/press-BM-draft2.patch; echo "C17 PATCH EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C17 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10330,10352,10354,10366,10368,10369,10370,10371,10372,10373,10374,10375,10376,10378,10382,10386,10390,10399,10400,10401 --out /tmp/k1/sd211 --tier draft > /tmp/k1/c17a.log 2>&1; echo "C17 ROW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 10370,10372,10374,10376,10378,10380,10384,10390,10399,10400 --out /tmp/k1/sd212 --tier draft > /tmp/k1/c17b.log 2>&1; echo "C17 HD EXIT $?"
git checkout HEAD -- src; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C17 CHAIN DONE
