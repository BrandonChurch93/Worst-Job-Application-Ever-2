cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
rm -rf /tmp/k1/sd1046 /tmp/k1/sd1047 /tmp/k1/live-fbase /tmp/k1/live-fchange
F=8380,8404,8616,9300,9430,9629,13149,13200,13320,13600,13900
for side in base change; do
  if [ $side = base ]; then git checkout 95eade44 -- src/boss/film/shots.ts src/boss/film/path.ts; out=/tmp/k1/sd1046; else out=/tmp/k1/sd1047; fi
  echo "C184 $side shots $(md5sum src/boss/film/shots.ts | cut -c1-8) path $(md5sum src/boss/film/path.ts | cut -c1-8)"
  python3 /tmp/k1/lon.py; echo "C184 $side LON EXIT $?"
  cp /tmp/k1/zz-rev.mjs pipeline/change002/
  node pipeline/change002/zz-rev.mjs --frames $F --tier draft --out $out > /tmp/k1/c184-$side.log 2>&1; echo "C184 $side DRAW EXIT $? $(date -u)"
  git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-rev.mjs
  node pipeline/change002/camera-live.mjs --only hold --level high --tag f$side --raw /tmp/k1/live-f$side --draws 5 > /tmp/k1/c184-live-$side.log 2>&1; echo "C184 $side LIVE EXIT $? $(date -u)"
  rm -f pipeline/change002/proof/camera/live-hold-f$side.jpg pipeline/change002/proof/camera/live-f$side.json
  git checkout HEAD -- src/boss/film/shots.ts src/boss/film/path.ts
  echo "C184 $side RESTORED dirty [$(git status --short | tr '\n' ' ' | cut -c1-300)]"
done
for f in $(echo $F | tr ',' ' '); do t=$(printf %06d $f); cmp -s /tmp/k1/sd1046/none-f$t.png /tmp/k1/sd1047/none-f$t.png; echo "C184 FILM $f SAME EXIT $?"; done
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo C184 CHAIN DONE
