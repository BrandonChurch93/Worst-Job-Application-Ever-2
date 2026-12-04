cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd37*; mkdir -p /tmp/k1/sd370r
base() { git checkout HEAD -- src; python3 /tmp/k1/place9h.py 195 495 -130 && python3 /tmp/k1/close9.py 80; }
L() { echo "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: $8, az: $1, el: $2, tall: $3, fov: $5, drop: $6, open: $7 }, { on: 'arrow', lift: $8, az: $1, el: $2, tall: $4, fov: $5, drop: $6, open: $7 })"; }
n=4
for v in "-104 36 178 166 42 0.03 2 10" "-100 40 178 166 42 0.03 2 10"; do
  n=$((n+1)); mkdir -p /tmp/k1/sd37M$n; base; python3 /tmp/k1/var9.py lies "$(L $v)"; echo "C41 M$n EDIT EXIT $? ($v)"
  node pipeline/change002/zz-cuts.mjs --format preview --frames 8320 --out /tmp/k1/sd37M$n --tier draft > /tmp/k1/c41-M$n.log 2>&1; echo "C41 M$n EXIT $?"
done
base; echo "C41 BASE EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c41-tsc.log 2>&1; echo "C41 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620,8680 --out /tmp/k1/sd370r --tier review > /tmp/k1/c41-r.log 2>&1; echo "C41 REVIEW EXIT $? $(date -u +%H:%M:%SZ)"
git checkout HEAD -- src; echo "C41 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C41 CHAIN DONE
