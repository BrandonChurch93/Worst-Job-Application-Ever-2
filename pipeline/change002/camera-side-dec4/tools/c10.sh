cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }"
rm -rf /tmp/k1/sd199 /tmp/k1/sd200; mkdir -p /tmp/k1/sd199 /tmp/k1/sd200
node pipeline/change002/zz-cuts.mjs --format preview --frames 10299,10315,10399,10400 --out /tmp/k1/sd199 --tier draft > /tmp/k1/c10a.log 2>&1; echo "C10 ASIS EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C10 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10300,10308,10316,10330,10399,10400 --out /tmp/k1/sd200 --tier draft > /tmp/k1/c10b.log 2>&1; echo "C10 ROW EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C10 CHAIN DONE
