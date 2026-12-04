cd /tmp/k1/reh
P=/tmp/k1/camera-NEW-first-cut-on-8cb12ad3.patch
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T NEW LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-n6.ts; echo "$T LAID IS N6 EXIT $?"
rm -rf $OUT
cp $TR src/boss/film/shots.ts
node /tmp/k1/slist.mjs $OUT $FB > /tmp/k1/$T-tr.log 2>&1; echo "$T DRAW EXIT $? $(date -u +%H:%M:%SZ)"
cp /tmp/k1/shots-n6.ts src/boss/film/shots.ts
git apply -R $P; echo "$T NEW UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
