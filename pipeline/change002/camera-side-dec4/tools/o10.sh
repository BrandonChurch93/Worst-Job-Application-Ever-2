cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in sd177 sd178 sd179 sd180 sd181 sd182; do rm -rf /tmp/k1/$d; mkdir -p /tmp/k1/$d; done
HD=10374,10376,10378,10380,10382,10384,10386,10388,10390,10392
PV=10396,10400,10410,10436
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd177 --tier draft > /tmp/k1/o10a.log 2>&1; echo "ASIS HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames $PV --out /tmp/k1/sd178 --tier draft > /tmp/k1/o10b.log 2>&1; echo "ASIS PV EXIT $?"
python3 /tmp/k1/press-edit.py a; echo "WAY A EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd179 --tier draft > /tmp/k1/o10c.log 2>&1; echo "WAY A HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames $PV --out /tmp/k1/sd180 --tier draft > /tmp/k1/o10d.log 2>&1; echo "WAY A PV EXIT $?"
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE A EXIT $?"
python3 /tmp/k1/press-edit.py b; echo "WAY B EDIT EXIT $?"; git diff --stat | tail -1
node pipeline/change002/camera-frames.mjs --frames $HD --out /tmp/k1/sd181 --tier draft > /tmp/k1/o10e.log 2>&1; echo "WAY B HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames $PV --out /tmp/k1/sd182 --tier draft > /tmp/k1/o10f.log 2>&1; echo "WAY B PV EXIT $?"
git checkout HEAD -- src/pages/step4/index.ts; echo "RESTORE B EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ)"
echo O10 CHAIN DONE
