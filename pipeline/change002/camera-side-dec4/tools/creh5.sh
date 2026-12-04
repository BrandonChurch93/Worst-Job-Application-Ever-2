cd /tmp/k1/reh
P=/tmp/k1/camera-NEW-first-cut-on-8cb12ad3.patch
B=/home/user/.perplexity/attachments/fefc0bcb633b45dd8823bd8be43ecefe/boss-answers-scratch-for-fight.diff
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T NEW LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-n6.ts; echo "$T LAID IS N6 EXIT $?"
git apply $B; echo "$T BOSS LAID EXIT $?"
for AZ in $AZS; do
python3 - <<PY
s=open('/tmp/k1/shots-n6.ts').read()
old="  F8: [lens('boss', -78, 3, 380, 55, { lift: 100 })],"
assert s.count(old)==1
open('src/boss/film/shots.ts','w').write(s.replace(old,"  F8: [lens('boss', $AZ, 12, 620, 50, { lift: 100 })],"))
PY
rm -rf $OUT$AZ
node /tmp/k1/slist.mjs $OUT$AZ $FB > /tmp/k1/$T$AZ.log 2>&1; echo "$T DRAW AZ $AZ EXIT $? $(date -u +%H:%M:%SZ)"
done
git apply -R $B; echo "$T BOSS UNLAID EXIT $?"
cp /tmp/k1/shots-n6.ts src/boss/film/shots.ts
git apply -R $P; echo "$T NEW UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
