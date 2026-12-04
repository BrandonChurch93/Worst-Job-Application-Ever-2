cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J23 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C79 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd691; mkdir -p /tmp/k1/sd691
python3 /tmp/k1/a3set.py "lens('arrow', -90, 4, 380, 46, { at: [700, 590], lift: 95 })"; echo "C79 SET L1 EXIT $?"
grep -q "C79 SET L1 EXIT 0" /tmp/k1/c79.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --name L1 --out /tmp/k1/sd691 --tier draft > /tmp/k1/c79-l1.log 2>&1; echo "C79 L1 EXIT $?"; }
python3 /tmp/k1/a3set.py "lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 110 })"; echo "C79 SET L3 EXIT $?"
grep -q "C79 SET L3 EXIT 0" /tmp/k1/c79.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --name L3 --out /tmp/k1/sd691 --tier draft > /tmp/k1/c79-l3.log 2>&1; echo "C79 L3 EXIT $?"; }
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C79 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C79 CHAIN DONE
