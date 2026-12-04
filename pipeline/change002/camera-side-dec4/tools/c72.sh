cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py && python3 /tmp/k1/hook11.py; echo "C72 EDIT EXIT $?"
grep -q "C72 EDIT EXIT 0" /tmp/k1/c72.log || { git checkout HEAD -- src/film-order.json; echo C72 STOPPED; echo C72 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd632; mkdir -p /tmp/k1/sd632
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c72.json --out /tmp/k1/sd632 --tier draft > /tmp/k1/c72-var.log 2>&1; echo "C72 VAR EXIT $?"
git checkout HEAD -- src/film-order.json; cp /tmp/k1/shots22.keep.ts src/boss/film/shots.ts; echo "C72 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j22-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C72 CHAIN DONE
