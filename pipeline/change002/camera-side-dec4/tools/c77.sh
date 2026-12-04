cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J23 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C77 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd671; mkdir -p /tmp/k1/sd671
grep -q "C77 EDIT1 EXIT 0" /tmp/k1/c77.log && { node pipeline/change002/zz-cuts.mjs --format preview --frames 12756,12749,12770,12790,12745 --out /tmp/k1/sd671 --tier draft > /tmp/k1/c77-a.log 2>&1; echo "C77 A EXIT $?"; }
git checkout HEAD -- src/film-order.json; echo "C77 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C77 CHAIN DONE
