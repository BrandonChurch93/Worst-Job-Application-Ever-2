cd /tmp/k1/reh
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8) free $(df -BM --output=avail /tmp | tail -1)"
for tr in $TRS; do
  free=$(df -BM --output=avail /tmp | tail -1 | tr -dc 0-9)
  if [ "$free" -lt 850 ]; then echo "$T NO DRAW, FREE $free"; break; fi
  cp /tmp/k1/o674/shots-$tr.ts src/boss/film/shots.ts
  rm -rf /tmp/k1/o674/$T-$tr; node /tmp/k1/o674/slist2.mjs /tmp/k1/o674/$T-$tr $FB > /tmp/k1/o674/$T-$tr.log 2>&1; rc=$?; echo "$T DRAW $tr EXIT $rc $(date -u +%H:%M:%SZ) free $free"
done
git checkout -- src/boss/film/shots.ts; rc=$?; echo "$T RESTORE EXIT $rc"
echo "$T AFTER: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] shots $(md5sum < src/boss/film/shots.ts | cut -c1-8) overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail /tmp | tail -1)"
echo "$T CHAIN DONE"
