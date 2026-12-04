cd /tmp/k1/reh
P=/tmp/k1/camera-NEW-first-cut-on-8cb12ad3.patch
B=/home/user/.perplexity/attachments/fefc0bcb633b45dd8823bd8be43ecefe/boss-answers-scratch-for-fight.diff
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T NEW LAID EXIT $?"
cp src/boss/film/shots.ts /tmp/k1/$T-shots-laid.ts
python3 - <<PY
import re
p='src/boss/film/shots.ts'; s=open(p).read()
old="  F8: [lens('boss', -78, 3, 380, 55, { lift: 100 })],"
assert s.count(old)==1
open(p,'w').write(s.replace(old,"  F8: [$ROW],"))
PY
echo "$T ROW SET EXIT $? $(grep -n ' F8:' src/boss/film/shots.ts)"
rm -rf $OUT-a $OUT-b
node /tmp/share/slice4.mjs $OUT-a 11150 11218 34 0 0 > /tmp/k1/$T-a.log 2>&1; echo "$T DRAW WITHOUT BOSS EXIT $? $(date -u +%H:%M:%SZ)"
git apply $B; echo "$T BOSS LAID EXIT $?"
node /tmp/share/slice4.mjs $OUT-b 11150 11218 34 0 0 > /tmp/k1/$T-b.log 2>&1; echo "$T DRAW WITH BOSS EXIT $? $(date -u +%H:%M:%SZ)"
git apply -R $B; echo "$T BOSS UNLAID EXIT $?"
cp /tmp/k1/$T-shots-laid.ts src/boss/film/shots.ts
git apply -R $P; echo "$T NEW UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
