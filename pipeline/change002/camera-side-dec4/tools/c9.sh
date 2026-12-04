cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout -q --detach cb4be3a6; echo "CHECKOUT EXIT $?"; echo "HEAD $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }"
rm -rf /tmp/k1/sd197 /tmp/k1/sd198; mkdir -p /tmp/k1/sd197 /tmp/k1/sd198
node pipeline/change002/zz-cuts.mjs --format preview --frames 10330,10352,10375,10376,10377,10378,10379,10380,10381,10382 --out /tmp/k1/sd197 --tier draft > /tmp/k1/c9a.log 2>&1; echo "C9 ASIS EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C9 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10330,10340,10352,10370,10378 --out /tmp/k1/sd198 --tier draft > /tmp/k1/c9b.log 2>&1; echo "C9 ROW EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout -q scratch/j20; echo "BACK EXIT $?"; echo "HEAD $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C9 CHAIN DONE
