cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in sd186 sd187 sd188 sd189; do rm -rf /tmp/k1/$d; mkdir -p /tmp/k1/$d; done
L="{ on: 'arena', at: [905, 640], lift: 30, az: -90, el: 34, tall: 220, fov: 40, drop: 0.19, open: 0.35 }"
python3 /tmp/k1/pressc.py hold 10238 "$L"; echo "C HOLD EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 10362,10364,10366,10367,10368,10369,10370,10371,10372,10373,10374,10375,10376,10377,10378,10379,10380,10381,10382,10383,10384 --out /tmp/k1/sd186 --tier draft > /tmp/k1/c4a.log 2>&1; echo "C HOLD HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10237,10238,10239,10300,10306,10312,10318,10324,10330,10336,10342,10348,10354,10360,10390,10392,10396,10400,10410,10436 --out /tmp/k1/sd187 --tier draft > /tmp/k1/c4b.log 2>&1; echo "C HOLD PV EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE HOLD EXIT $?"
python3 /tmp/k1/pressc.py out 10238 "$L" 290; echo "C OUT EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames 10386,10388,10390,10392 --out /tmp/k1/sd188 --tier draft > /tmp/k1/c4c.log 2>&1; echo "C OUT HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10396,10400,10410,10436 --out /tmp/k1/sd189 --tier draft > /tmp/k1/c4d.log 2>&1; echo "C OUT PV EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE OUT EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo C4 CHAIN DONE
