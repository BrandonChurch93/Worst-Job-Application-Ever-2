cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C85 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd741; mkdir -p /tmp/k1/sd741
cp /tmp/k1/shots24b.trial.ts src/boss/film/shots.ts; echo "C85 SET EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd741 --tier draft --frames 9603,9605,9609,9613,9619 > /tmp/k1/c85-a.log 2>&1; echo "C85 A EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C85 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C85 CHAIN DONE
