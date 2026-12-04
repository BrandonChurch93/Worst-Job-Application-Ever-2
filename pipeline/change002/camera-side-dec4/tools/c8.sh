cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }"
rm -rf /tmp/k1/sd194 /tmp/k1/sd195 /tmp/k1/sd196; mkdir -p /tmp/k1/sd194 /tmp/k1/sd195 /tmp/k1/sd196
node pipeline/change002/zz-cuts.mjs --format preview --frames 10399 --out /tmp/k1/sd196 --tier draft > /tmp/k1/c8c.log 2>&1; echo "C8 ASIS EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C8 EDIT A EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10290,10296,10299,10300,10304,10310,10316,10322,10330,10354,10366,10370,10371,10372,10374,10380,10390,10399,10400 --out /tmp/k1/sd194 --tier draft > /tmp/k1/c8a.log 2>&1; echo "C8 A EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE A EXIT $?"
python3 /tmp/k1/pressc.py cut 10316 "$L" 10400; echo "C8 EDIT B EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10304,10310,10315,10316,10322 --out /tmp/k1/sd195 --tier draft > /tmp/k1/c8b.log 2>&1; echo "C8 B EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE B EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C8 CHAIN DONE
