cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J23 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C78 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd681; mkdir -p /tmp/k1/sd681
python3 /tmp/k1/a3set.py "lens('mid', -90, 4, 380, 46, { at: [700, 590], lift: 95 })"; echo "C78 SET L1 EXIT $?"
grep -q "C78 SET L1 EXIT 0" /tmp/k1/c78.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --name L1 --out /tmp/k1/sd681 --tier draft > /tmp/k1/c78-l1.log 2>&1; echo "C78 L1 EXIT $?"; }
python3 /tmp/k1/a3set.py "lens('mid', -92, 6, 450, 46, { at: [765, 585], lift: 105 })"; echo "C78 SET L2 EXIT $?"
grep -q "C78 SET L2 EXIT 0" /tmp/k1/c78.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --name L2 --out /tmp/k1/sd681 --tier draft > /tmp/k1/c78-l2.log 2>&1; echo "C78 L2 EXIT $?"; }
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C78 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C78 CHAIN DONE
