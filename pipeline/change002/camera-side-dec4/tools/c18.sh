cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
i=0
for L in "{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 204, fov: 40, drop: 0.07, open: 0.35 }" "{ on: 'arena', at: [905, 640], lift: 30, az: -75, el: 45, tall: 204, fov: 40, drop: 0.07, open: 0.35 }" "{ on: 'arena', at: [905, 640], lift: 30, az: -100, el: 40, tall: 204, fov: 40, drop: 0.07, open: 0.35 }" "{ on: 'arena', at: [905, 640], lift: 30, az: -65, el: 40, tall: 204, fov: 40, drop: 0.07, open: 0.35 }"; do
i=$((i+1)); rm -rf /tmp/k1/sd22$i; mkdir -p /tmp/k1/sd22$i
git apply /tmp/k1/press-BM-draft2.patch; echo "C18 V$i PATCH EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C18 V$i EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10366,10370,10374 --out /tmp/k1/sd22$i --tier draft > /tmp/k1/c18-$i.log 2>&1; echo "C18 V$i ROW EXIT $?"
git checkout HEAD -- src; echo "C18 V$i RESTORE EXIT $?"
done
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C18 CHAIN DONE
