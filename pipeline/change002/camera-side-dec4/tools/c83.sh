cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C83 EDIT1 EXIT $?"
rm -rf /tmp/k1/sd731; mkdir -p /tmp/k1/sd731
D="node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd731 --tier draft"
git apply /tmp/k1/room-way3b.patch; echo "C83 SET R3 EXIT $?"
$D --frames 13346,13382,13411 --name R3 > /tmp/k1/c83-r3.log 2>&1; echo "C83 R3 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts
cp /tmp/k1/shots24b.trial.ts src/boss/film/shots.ts; echo "C83 SET A9 EXIT $?"
$D --frames 9620,9627,9634,9645,9656 --name W > /tmp/k1/c83-w.log 2>&1; echo "C83 W EXIT $?"
cp /tmp/k1/shots23.keep.ts src/boss/film/shots.ts
git checkout HEAD -- src/film-order.json; echo "C83 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C83 CHAIN DONE
