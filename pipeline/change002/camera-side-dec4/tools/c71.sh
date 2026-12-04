cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py && python3 /tmp/k1/hook11.py; echo "C71 EDIT EXIT $?"
grep -q "C71 EDIT EXIT 0" /tmp/k1/c71.log || { git checkout HEAD -- src/film-order.json; echo C71 STOPPED; echo C71 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd631; mkdir -p /tmp/k1/sd631
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c71.json --out /tmp/k1/sd631 --tier draft > /tmp/k1/c71-var.log 2>&1; echo "C71 VAR EXIT $?"
git checkout HEAD -- src/film-order.json; cp /tmp/k1/shots22.keep.ts src/boss/film/shots.ts; echo "C71 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j22-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C71 CHAIN DONE
