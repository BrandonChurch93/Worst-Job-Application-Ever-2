cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.14, open: 0.35 }"
rm -rf /tmp/k1/sd206 /tmp/k1/sd207 /tmp/k1/sd208; mkdir -p /tmp/k1/sd206 /tmp/k1/sd207 /tmp/k1/sd208
git apply /tmp/k1/press-BM-draft1.patch; echo "C15 PATCH EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C15 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10300,10316,10330,10352,10354,10366,10370,10374,10378,10390,10399 --out /tmp/k1/sd206 --tier draft > /tmp/k1/c15a.log 2>&1; echo "C15 ROW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 10370,10374,10380,10390 --out /tmp/k1/sd207 --tier draft > /tmp/k1/c15b.log 2>&1; echo "C15 HD EXIT $?"
python3 /tmp/k1/o9a.py; H=$?; echo "HOOK EDIT EXIT $H"
if [ $H -eq 0 ]; then
node pipeline/change002/zz-trace.mjs --format preview --frames 10390 --off finish-fx,arena-wisps,power-crater,arena-finish,arena-chips,finish,stand,boss-look1-fx,arena-fire-smoke-columns,beyond --out /tmp/k1/sd208 > /tmp/k1/c15c.log 2>&1; echo "C15 TRACE EXIT $?"
fi
git checkout HEAD -- src; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C15 CHAIN DONE
