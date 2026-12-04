cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd191; mkdir -p /tmp/k1/sd191
python3 /tmp/k1/pressc.py cut 10238 "{ on: 'arena', at: [905, 640], lift: 30, az: -90, el: 35, tall: 242, fov: 40, drop: 0.19, open: 0.35 }" 10400; echo "C5 EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-cuts.mjs --format preview --frames 10330,10336,10354,10370,10384,10396,10398,10399,10400,10401,10402,10404,10408 --out /tmp/k1/sd191 --tier draft > /tmp/k1/c5a.log 2>&1; echo "C5 PV EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C5 CHAIN DONE
