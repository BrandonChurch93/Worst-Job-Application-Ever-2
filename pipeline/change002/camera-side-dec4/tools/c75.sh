cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C75 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd651; mkdir -p /tmp/k1/sd651
grep -q "C75 EDIT1 EXIT 0" /tmp/k1/c75.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --out /tmp/k1/sd651 --tier draft > /tmp/k1/c75-a3.log 2>&1; echo "C75 A3 EXIT $?"; }
git checkout HEAD -- src/film-order.json; echo "C75 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j22-wip.patch && echo yes || echo NO)"
cd /tmp/k1/w21
echo "W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src tests; git apply /tmp/k1/boss-slam-ONE-0739.patch; echo "C75 EDIT2 EXIT $?"
grep -q "C75 EDIT2 EXIT 0" /tmp/k1/c75.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 8082 --out /tmp/k1/sd651 --tier draft > /tmp/k1/c75-cur.log 2>&1; echo "C75 CUR EXIT $?"; }
python3 /tmp/k1/hook10.py; echo "C75 EDIT3 EXIT $?"
grep -q "C75 EDIT3 EXIT 0" /tmp/k1/c75.log && { node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c75.json --out /tmp/k1/sd651 --tier draft > /tmp/k1/c75-var.log 2>&1; echo "C75 VAR EXIT $?"; }
git checkout HEAD -- src tests; echo "C75 RESTORE2 EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C75 CHAIN DONE
