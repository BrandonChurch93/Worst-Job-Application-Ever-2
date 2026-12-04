cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J23 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C80 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd701; mkdir -p /tmp/k1/sd701
FR=12713,12720,12727,12738,12748
python3 /tmp/k1/h4set.py "lens('arrow', -75, 4, 560, 50, { at: [560, 610], lift: 120 })"; echo "C80 SET B EXIT $?"
grep -q "C80 SET B EXIT 0" /tmp/k1/c80.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames $FR --name B --out /tmp/k1/sd701 --tier draft > /tmp/k1/c80-b.log 2>&1; echo "C80 B EXIT $?"; }
python3 /tmp/k1/h4set.py "lens('arrow', -39, 2, 420, 50, { at: [420, 620], lift: 190 })"; echo "C80 SET C EXIT $?"
grep -q "C80 SET C EXIT 0" /tmp/k1/c80.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames $FR --name C --out /tmp/k1/sd701 --tier draft > /tmp/k1/c80-c.log 2>&1; echo "C80 C EXIT $?"; }
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C80 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C80 CHAIN DONE
