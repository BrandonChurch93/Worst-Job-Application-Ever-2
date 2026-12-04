cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd661; mkdir -p /tmp/k1/sd661
git checkout HEAD -- src tests; git apply /tmp/k1/boss-slam-ONE-0739.patch && python3 /tmp/k1/hook10.py; echo "C76 EDIT2 EXIT $?"
grep -q "C76 EDIT2 EXIT 0" /tmp/k1/c76.log && { node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c76.json --out /tmp/k1/sd661 --tier draft > /tmp/k1/c76-var.log 2>&1; echo "C76 VAR EXIT $?"; }
git checkout HEAD -- src tests; echo "C76 RESTORE2 EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
cd /home/user/workspace/wja
echo "J23 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C76 EDIT1 EXIT $?"
grep -q "C76 EDIT1 EXIT 0" /tmp/k1/c76.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613,12707,12711,12712,12713,12716,12722,12731,12741,12748,12749,12756 --out /tmp/k1/sd661 --tier draft > /tmp/k1/c76-a3.log 2>&1; echo "C76 A3 EXIT $?"; }
git checkout HEAD -- src/film-order.json; echo "C76 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C76 CHAIN DONE
