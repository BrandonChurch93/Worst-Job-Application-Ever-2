echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
rm -rf /tmp/k1/sd1039 /tmp/k1/sd1040 /tmp/k1/live-wbase /tmp/k1/live-wchange
for side in base change; do
  if [ $side = base ]; then tree=/home/user/workspace/wja; out=/tmp/k1/sd1039; else tree=/tmp/k1/wwarn; out=/tmp/k1/sd1040; fi
  cd $tree
  echo "C175 $side TREE $(git rev-parse --short=8 HEAD) dirty [$(git status --short | grep -v '^??' | tr '\n' ' ')]"
  python3 /tmp/k1/lon.py; echo "C175 $side LON EXIT $?"
  cp /tmp/k1/zz-rev.mjs pipeline/change002/
  node pipeline/change002/zz-rev.mjs --frames 8380,8391,8398,8404,8420,8616,9590 --tier draft --out $out > /tmp/k1/c175-$side.log 2>&1; echo "C175 $side DRAW EXIT $? $(date -u)"
  git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-rev.mjs
  echo "C175 $side RESTORED dirty [$(git status --short | grep -v '^??' | tr '\n' ' ')]"
done
for side in base change; do
  if [ $side = base ]; then tree=/home/user/workspace/wja; else tree=/tmp/k1/wwarn; fi
  cd $tree
  node pipeline/change002/camera-live.mjs --only hold --level high --tag w$side --raw /tmp/k1/live-w$side --draws 5 > /tmp/k1/c175-live-$side.log 2>&1; echo "C175 $side LIVE EXIT $? $(date -u)"
  echo "C175 $side AFTER LIVE status [$(git status --short | tr '\n' ' ' | cut -c1-300)]"
done
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C175 CHAIN DONE
