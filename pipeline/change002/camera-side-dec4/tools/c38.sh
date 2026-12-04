cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd34*
base() { git checkout HEAD -- src; python3 /tmp/k1/place9g.py 195 495 && python3 /tmp/k1/close9.py 80; }
L() { echo "row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: $1, az: $2, el: $3, tall: $4, fov: $6, drop: $7 }, { on: 'arrow', lift: $1, az: $2, el: $3, tall: $5, fov: $6, drop: $7 })"; }
n=4
for v in "20 -118 35 200 185 46 0.18" "20 -105 30 200 185 46 0.15" "20 -90 40 190 175 50 0.15" "26 -20 12 165 150 55 0.05" "20 -130 42 190 175 46 0.15"; do
  n=$((n+1)); mkdir -p /tmp/k1/sd34L$n; base; python3 /tmp/k1/var9.py lies "$(L $v)"; echo "C38 L$n EDIT EXIT $? ($v)"
  node pipeline/change002/zz-cuts.mjs --format preview --frames 8320 --out /tmp/k1/sd34L$n --tier draft > /tmp/k1/c38-L$n.log 2>&1; echo "C38 L$n EXIT $?"
done
npx tsc --noEmit -p . > /tmp/k1/c38-tsc.log 2>&1; echo "C38 TSC EXIT $?"
mkdir -p /tmp/k1/sd34B3 /tmp/k1/sd34B4
base; python3 /tmp/k1/var9.py beaten "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -145, el: 14, open: 0.6 }, { ...BEATEN, az: -145, el: 22, tall: 104, open: 0.6 })"; echo "C38 B3 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8516,8620,8680 --out /tmp/k1/sd34B3 --tier draft > /tmp/k1/c38-B3.log 2>&1; echo "C38 B3 EXIT $?"
base; python3 /tmp/k1/var9.py beaten "row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: -140, el: 16, open: 0.6 }, { ...BEATEN, az: -140, el: 26, tall: 104, open: 0.6 })"; echo "C38 B4 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8620,8680 --out /tmp/k1/sd34B4 --tier draft > /tmp/k1/c38-B4.log 2>&1; echo "C38 B4 EXIT $?"
git checkout HEAD -- src; echo "C38 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C38 CHAIN DONE
