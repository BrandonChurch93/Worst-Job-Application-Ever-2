cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
rm -rf /tmp/k1/sd1048 /tmp/k1/sd1049
for side in base change; do
  if [ $side = base ]; then git checkout 95eade44 -- src/boss/film/shots.ts src/boss/film/path.ts; out=/tmp/k1/sd1048; else out=/tmp/k1/sd1049; fi
  python3 /tmp/k1/lon.py; echo "C185 $side LON EXIT $?"
  cp /tmp/k1/zz-rev.mjs pipeline/change002/
  node pipeline/change002/zz-rev.mjs --frames 13900 --tier draft --out $out > /tmp/k1/c185-$side.log 2>&1; echo "C185 $side DRAW EXIT $? $(date -u)"
  git checkout HEAD -- src/film-order.json src/boss/film/shots.ts src/boss/film/path.ts; rm -f pipeline/change002/zz-rev.mjs
done
cmp -s /tmp/k1/sd1048/none-f013900.png /tmp/k1/sd1049/none-f013900.png; echo "C185 ALONE BASE vs ALONE CHANGE SAME EXIT $?"
cmp -s /tmp/k1/sd1048/none-f013900.png /tmp/k1/sd1046/none-f013900.png; echo "C185 ALONE BASE vs IN SEQUENCE BASE SAME EXIT $?"
cmp -s /tmp/k1/sd1049/none-f013900.png /tmp/k1/sd1047/none-f013900.png; echo "C185 ALONE CHANGE vs IN SEQUENCE CHANGE SAME EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) dirty [$(git status --short | tr '\n' ' ')]"
echo C185 CHAIN DONE
