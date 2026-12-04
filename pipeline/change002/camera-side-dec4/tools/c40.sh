cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd36*
base() { git checkout HEAD -- src; python3 /tmp/k1/place9h.py 195 495 -130 && python3 /tmp/k1/close9.py 80; }
L() { echo "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 20, az: $1, el: $2, tall: $3, fov: $5, drop: $6, open: $7 }, { on: 'arrow', lift: 20, az: $1, el: $2, tall: $4, fov: $5, drop: $6, open: $7 })"; }
n=0
for v in "-100 35 180 168 46 0.08 2" "-95 38 190 175 46 0.10 2" "-108 35 175 165 40 0.10 2" "-100 32 170 160 40 0.08 2"; do
  n=$((n+1)); mkdir -p /tmp/k1/sd36M$n; base; python3 /tmp/k1/var9.py lies "$(L $v)"; echo "C40 M$n EDIT EXIT $? ($v)"
  node pipeline/change002/zz-cuts.mjs --format preview --frames 8320 --out /tmp/k1/sd36M$n --tier draft > /tmp/k1/c40-M$n.log 2>&1; echo "C40 M$n EXIT $?"
done
npx tsc --noEmit -p . > /tmp/k1/c40-tsc.log 2>&1; echo "C40 TSC EXIT $?"
n=0
for el in 28 31; do
  n=$((n+1)); mkdir -p /tmp/k1/sd36N$n; base; python3 /tmp/k1/var9.py beaten "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -130, el: $el, open: 0.6 }, { ...BEATEN, az: -130, el: 26, tall: 104, open: 0.6 })"; echo "C40 N$n EDIT EXIT $? (el $el)"
  node pipeline/change002/zz-cuts.mjs --format hd --frames 8516 --out /tmp/k1/sd36N$n --tier draft > /tmp/k1/c40-N$n.log 2>&1; echo "C40 N$n EXIT $?"
done
git checkout HEAD -- src; echo "C40 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C40 CHAIN DONE
