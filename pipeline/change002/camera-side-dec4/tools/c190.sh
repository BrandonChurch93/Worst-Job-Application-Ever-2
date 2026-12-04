cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c190-tsc.log 2>&1; echo "C190 TSC EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c190-test.log 2>&1; echo "C190 K TESTS EXIT $? $(date -u)"
npx rolldown -c /tmp/k1/zz-roll15change.config.mjs > /tmp/k1/zz-roll15change.log 2>&1; echo "C190 ROLL EXIT $?"
node /tmp/k1/zz-lensall-f-change.mjs > /tmp/k1/lensall-f-change2.txt 2>&1; echo "C190 LENSALL EXIT $?"
rm -rf /tmp/k1/sd1055 /tmp/k1/live-fchange2
F=8380,8404,8616,9300,9430,9629,13149,13200,13320,13600,13900
echo "C190 change shots $(md5sum src/boss/film/shots.ts | cut -c1-8) path $(md5sum src/boss/film/path.ts | cut -c1-8)"
python3 /tmp/k1/lon.py; echo "C190 LON EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames $F --tier draft --out /tmp/k1/sd1055 > /tmp/k1/c190-draw.log 2>&1; echo "C190 DRAW EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-rev.mjs
for f in $(echo $F | tr ',' ' '); do t=$(printf %06d $f); cmp -s /tmp/k1/sd1046/none-f$t.png /tmp/k1/sd1055/none-f$t.png; echo "C190 FILM $f SAME AS BASE EXIT $?"; done
echo "C190 FRAMES END $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
node pipeline/change002/camera-live.mjs --only hold --level high --tag fchange2 --raw /tmp/k1/live-fchange2 --draws 5 > /tmp/k1/c190-live.log 2>&1; echo "C190 LIVE EXIT $? $(date -u)"
rm -f pipeline/change002/proof/camera/live-hold-fchange2.jpg pipeline/change002/proof/camera/live-fchange2.json
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo C190 CHAIN DONE
