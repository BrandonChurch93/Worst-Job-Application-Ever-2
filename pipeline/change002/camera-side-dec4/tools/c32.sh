cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
TOP="row('zz-top1', 8400, 8401, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })"
for v in 80 100; do
  rm -rf /tmp/k1/sd27$v; mkdir -p /tmp/k1/sd27$v/top
  git checkout HEAD -- src; python3 /tmp/k1/place9e.py; python3 /tmp/k1/close9.py $v; echo "C32 $v EDIT EXIT $?"
  node pipeline/change002/zz-cuts.mjs --format preview --frames 8300,8320,8401,8516,8620 --out /tmp/k1/sd27$v --tier draft > /tmp/k1/c32-$v.log 2>&1; echo "C32 $v PV EXIT $?"
  python3 /tmp/k1/topr.py "$TOP"; node pipeline/change002/zz-cuts.mjs --format preview --frames 8400 --out /tmp/k1/sd27$v/top --tier draft > /tmp/k1/c32-$v-top.log 2>&1; echo "C32 $v TOP EXIT $?"
done
git checkout HEAD -- src; echo "C32 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C32 CHAIN DONE
