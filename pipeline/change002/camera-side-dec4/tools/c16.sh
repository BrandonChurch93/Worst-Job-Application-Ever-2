cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.14, open: 0.35 }"
rm -rf /tmp/k1/sd209 /tmp/k1/sd210; mkdir -p /tmp/k1/sd209 /tmp/k1/sd210
git apply /tmp/k1/press-BM-draft1.patch; echo "C16 PATCH EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C16 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10368,10369,10371,10372,10373,10375,10376,10377,10379,10380,10381,10382,10383,10384,10385,10386,10401 --out /tmp/k1/sd209 --tier draft > /tmp/k1/c16a.log 2>&1; echo "C16 ROW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 10372,10376,10378,10384,10399,10400 --out /tmp/k1/sd210 --tier draft > /tmp/k1/c16b.log 2>&1; echo "C16 HD EXIT $?"
git checkout HEAD -- src; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C16 CHAIN DONE
