cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C81 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd711; mkdir -p /tmp/k1/sd711
D="node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd711 --tier draft"
python3 /tmp/k1/a3set.py "lens('arrow', -90, 4, 380, 46, { at: [700, 590], lift: 95 })"; echo "C81 SET L1 EXIT $?"
$D --frames 9603,9605,9607,9609,9611,9613 --name L1 > /tmp/k1/c81-l1.log 2>&1; echo "C81 L1 EXIT $?"
python3 /tmp/k1/a3set.py "lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 110 })"; echo "C81 SET L3 EXIT $?"
$D --frames 9603,9605,9607,9609,9611,9613 --name L3 > /tmp/k1/c81-l3.log 2>&1; echo "C81 L3 EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
$D --frames 12745,12749,12756 --name Pa > /tmp/k1/c81-pa.log 2>&1; echo "C81 PA EXIT $?"
$D --frames 12756,12749,12745 --name Pb > /tmp/k1/c81-pb.log 2>&1; echo "C81 PB EXIT $?"
$D --frames 12749 --name Pc > /tmp/k1/c81-pc.log 2>&1; echo "C81 PC EXIT $?"
git apply /tmp/k1/room-trial.patch; echo "C81 SET R1 EXIT $?"
$D --frames 13346,13382,13411 --name R1 > /tmp/k1/c81-r1.log 2>&1; echo "C81 R1 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts
git apply /tmp/k1/room-way2.patch; echo "C81 SET R2 EXIT $?"
$D --frames 13346,13382,13411 --name R2 > /tmp/k1/c81-r2.log 2>&1; echo "C81 R2 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts
git checkout HEAD -- src/film-order.json; echo "C81 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C81 CHAIN DONE
