cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
L="{ on: 'arena', at: [905, 640], lift: 30, az: -82, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }"
rm -rf /tmp/k1/sd201; mkdir -p /tmp/k1/sd201
git apply /tmp/k1/press-BM-draft1.patch; echo "C11 PATCH EXIT $?"
python3 /tmp/k1/pressc.py cut 10300 "$L" 10400; echo "C11 EDIT EXIT $?"
git diff --stat | tail -1
node pipeline/change002/zz-cuts.mjs --format preview --frames 10300,10316,10330,10352,10358,10364,10370,10374,10390 --out /tmp/k1/sd201 --tier draft > /tmp/k1/c11a.log 2>&1; echo "C11 ROW EXIT $?"
git checkout HEAD -- src; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l) untracked src $(git status --short src | grep -c '^??')"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C11 CHAIN DONE
