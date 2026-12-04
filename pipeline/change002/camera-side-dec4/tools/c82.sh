cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C82 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd721; mkdir -p /tmp/k1/sd721
cp /tmp/k1/shots24.trial.ts src/boss/film/shots.ts; echo "C82 SET EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd721 --tier draft --frames 9603,9605,9607,9609,9611,9613,9619,9620,9627,9634,9645,9656 > /tmp/k1/c82-a.log 2>&1; echo "C82 A EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C82 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C82 CHAIN DONE
