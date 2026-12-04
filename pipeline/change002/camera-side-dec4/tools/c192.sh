cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c192-tsc.log 2>&1; echo "C192 TSC EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c192-test.log 2>&1; echo "C192 K TESTS EXIT $? $(date -u)"
rm -rf /tmp/k1/sd1058
echo "C192 clean head $(git rev-parse --short=8 HEAD) shots $(md5sum src/boss/film/shots.ts | cut -c1-8) path $(md5sum src/boss/film/path.ts | cut -c1-8) dirty [$(git status --short | tr '\n' ' ')]"
python3 /tmp/k1/lon.py; echo "C192 LON EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames 9629 --tier draft --out /tmp/k1/sd1058 > /tmp/k1/c192-draw.log 2>&1; echo "C192 DRAW EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-rev.mjs
cmp -s /tmp/k1/sd1058/none-f009629.png /tmp/k1/sd1055/none-f009629.png; echo "C192 9629 ALONE vs IN SEQUENCE (c190) SAME EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo C192 CHAIN DONE
