cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
rm -rf /tmp/k1/sd1056 /tmp/k1/sd1057
F=8740,8800,8870,8940,8990,9100,9250,9420
for side in base change; do
  if [ $side = base ]; then git checkout 95eade44 -- src/boss/film/shots.ts src/boss/film/path.ts; out=/tmp/k1/sd1056; else out=/tmp/k1/sd1057; fi
  echo "C191 $side shots $(md5sum src/boss/film/shots.ts | cut -c1-8) path $(md5sum src/boss/film/path.ts | cut -c1-8)"
  python3 /tmp/k1/lon.py; echo "C191 $side LON EXIT $?"
  cp /tmp/k1/zz-rev.mjs pipeline/change002/
  node pipeline/change002/zz-rev.mjs --frames $F --tier draft --out $out > /tmp/k1/c191-$side.log 2>&1; echo "C191 $side DRAW EXIT $? $(date -u)"
  git checkout HEAD -- src/film-order.json src/boss/film/shots.ts src/boss/film/path.ts; rm -f pipeline/change002/zz-rev.mjs
done
for f in $(echo $F | tr ',' ' '); do t=$(printf %06d $f); cmp -s /tmp/k1/sd1056/none-f$t.png /tmp/k1/sd1057/none-f$t.png; echo "C191 FILM $f SAME EXIT $?"; done
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo C191 CHAIN DONE
