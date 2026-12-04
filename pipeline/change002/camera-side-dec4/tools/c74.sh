cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C74 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd641; mkdir -p /tmp/k1/sd641
grep -q "C74 EDIT1 EXIT 0" /tmp/k1/c74.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --out /tmp/k1/sd641 --tier draft > /tmp/k1/c74-a3.log 2>&1; echo "C74 A3 EXIT $?"; }
git checkout HEAD -- src/film-order.json; echo "C74 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j22-wip.patch && echo yes || echo NO)"
cd /tmp/k1/w21
echo "W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src tests; git apply /tmp/k1/boss-slam-ONE-0739.patch && python3 /tmp/k1/hook10.py; echo "C74 EDIT2 EXIT $?"
grep -q "C74 EDIT2 EXIT 0" /tmp/k1/c74.log && for k in T1 T2 T3; do node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c74-$k.json --out /tmp/k1/sd641 --tier draft > /tmp/k1/c74-var-$k.log 2>&1; echo "C74 VAR $k EXIT $?"; done
git checkout HEAD -- src tests; echo "C74 RESTORE2 EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C74 CHAIN DONE
