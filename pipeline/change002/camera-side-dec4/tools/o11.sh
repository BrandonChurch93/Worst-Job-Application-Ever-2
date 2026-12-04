cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in sd177 sd178 sd179 sd180 sd181 sd182 sd190; do rm -rf /tmp/k1/$d; mkdir -p /tmp/k1/$d; done
HD=10374,10376,10378,10380,10382,10384,10386,10388,10390,10392
PV=10396,10400,10410,10414,10418,10422,10426,10430,10436
L="{ on: 'arena', at: [905, 640], lift: 30, az: -90, el: 34, tall: 220, fov: 40, drop: 0.19, open: 0.35 }"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10330,10352,10370,10384,$PV --out /tmp/k1/sd178 --tier draft > /tmp/k1/o11b.log 2>&1; echo "ASIS PV EXIT $?"
python3 /tmp/k1/pressc.py hold 10238 "$L"; echo "C HOLD EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/zz-cuts.mjs --format preview --frames 10414,10418,10422,10426,10430 --out /tmp/k1/sd190 --tier draft > /tmp/k1/o11g.log 2>&1; echo "C HOLD PV EXIT $?"
npx vitest run tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/k-shots.test.ts tests/k-bar.test.ts tests/c8s-sky.test.ts tests/c8-wounds.test.ts tests/c8-wounds-heave.test.ts tests/c8s-acting.test.ts tests/b-boss-turn.test.ts tests/c8s-wire.test.ts > /tmp/k1/o11t.log 2>&1; echo "C TEST EXIT $?"
git checkout HEAD -- src/boss/film/shots.ts; echo "RESTORE C EXIT $?"
npx vitest run tests/k-fight-shots.test.ts tests/k-fight-lens.test.ts tests/k-shots.test.ts tests/k-bar.test.ts tests/c8s-sky.test.ts tests/c8-wounds.test.ts tests/c8-wounds-heave.test.ts tests/c8s-acting.test.ts tests/b-boss-turn.test.ts tests/c8s-wire.test.ts > /tmp/k1/o11u.log 2>&1; echo "ASIS TEST EXIT $?"
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd177 --tier draft > /tmp/k1/o11a.log 2>&1; echo "ASIS HD EXIT $?"
python3 /tmp/k1/press-edit.py a; echo "WAY A EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd179 --tier draft > /tmp/k1/o11c.log 2>&1; echo "WAY A HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10396,10400,10410,10436 --out /tmp/k1/sd180 --tier draft > /tmp/k1/o11d.log 2>&1; echo "WAY A PV EXIT $?"
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE A EXIT $?"
python3 /tmp/k1/press-edit.py b; echo "WAY B EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd181 --tier draft > /tmp/k1/o11e.log 2>&1; echo "WAY B HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10396,10400,10410,10436 --out /tmp/k1/sd182 --tier draft > /tmp/k1/o11f.log 2>&1; echo "WAY B PV EXIT $?"
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE B EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo O11 CHAIN DONE
