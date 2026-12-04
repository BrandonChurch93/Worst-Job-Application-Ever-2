cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd320* /tmp/k1/sd33*; mkdir -p /tmp/k1/sd320f /tmp/k1/sd320r
base() { git checkout HEAD -- src; python3 /tmp/k1/place9g.py 195 495 && python3 /tmp/k1/close9.py 80; }
base; echo "C37 EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c37-tsc.log 2>&1; echo "C37 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620 --out /tmp/k1/sd320f --tier final > /tmp/k1/c37-f.log 2>&1; echo "C37 FINAL 8620 EXIT $? $(date -u +%H:%M:%SZ)"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620 --out /tmp/k1/sd320r --tier review > /tmp/k1/c37-r.log 2>&1; echo "C37 REVIEW 8620 EXIT $? $(date -u +%H:%M:%SZ)"
L() { echo "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: $1, az: $2, el: $3, tall: $4, fov: $6, drop: 0.05 }, { on: 'arrow', lift: $1, az: $2, el: $3, tall: $5, fov: $6, drop: 0.05 })"; }
n=0
for v in "30 -30 14 200 180 55" "20 -30 22 190 172 55" "30 -40 16 210 190 55" "20 -20 26 180 165 55"; do
  n=$((n+1)); mkdir -p /tmp/k1/sd33L$n; base; python3 /tmp/k1/var9.py lies "$(L $v)"; echo "C37 L$n EDIT EXIT $? ($v)"
  node pipeline/change002/zz-cuts.mjs --format preview --frames 8320 --out /tmp/k1/sd33L$n --tier draft > /tmp/k1/c37-L$n.log 2>&1; echo "C37 L$n EXIT $?"
done
mkdir -p /tmp/k1/sd33B1 /tmp/k1/sd33B2
base; python3 /tmp/k1/var9.py beaten "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -190, tall: 112, open: 0.6 }, { ...BEATEN, az: -190, el: 18, tall: 100, open: 0.6 })"; echo "C37 B1 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8620,8680 --out /tmp/k1/sd33B1 --tier draft > /tmp/k1/c37-B1.log 2>&1; echo "C37 B1 EXIT $?"
base; python3 /tmp/k1/var9.py beaten "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -180, el: 14, open: 0.6 }, { ...BEATEN, az: -180, el: 24, tall: 104, open: 0.6 })"; echo "C37 B2 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620,8680 --out /tmp/k1/sd33B2 --tier draft > /tmp/k1/c37-B2.log 2>&1; echo "C37 B2 EXIT $?"
git checkout HEAD -- src; echo "C37 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C37 CHAIN DONE
