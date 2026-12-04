cd /tmp/k1/reh
P=/tmp/k1/camera-FINAL-on-a4eee659.patch
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T FINAL LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-n9.ts; echo "$T LAID IS N9 EXIT $?"
for b in $BS; do git apply $b; echo "$T UNDER $(md5sum < $b | cut -c1-8) LAID EXIT $?"; done
git status --short | tr '\n' ' ' > /tmp/k1/$T-laid.txt
if [ -n "$PROBE" ]; then cp $PROBE tests/zz-probe.test.ts; npx vitest run tests/zz-probe.test.ts > /tmp/k1/$T-probe.log 2>&1; echo "$T PROBE EXIT $?"; rm -f tests/zz-probe.test.ts; fi
i=0
for tr in $TRS; do
  i=$((i+1))
  cp /tmp/k1/shots-$tr.ts src/boss/film/shots.ts
  free=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9)
  if [ "$free" -lt 850 ]; then echo "$T NO DRAW, FREE $free"; break; fi
  rm -rf $OUT-$tr; node /tmp/k1/slist.mjs $OUT-$tr $FB > /tmp/k1/$T-$tr-tr.log 2>&1; echo "$T DRAW $tr EXIT $? $(date -u +%H:%M:%SZ) free $free"
done
if [ -n "$TRS" ]; then cp /tmp/k1/shots-n9.ts src/boss/film/shots.ts; fi
for b in $(echo $BS | tr ' ' '\n' | tac); do git apply -R $b; echo "$T UNDER UNLAID EXIT $?"; done
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
