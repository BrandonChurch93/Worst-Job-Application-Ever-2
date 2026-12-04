cd /tmp/k1/reh
P=/tmp/k1/camera-NEW-first-cut-on-8cb12ad3.patch
B=/home/user/.perplexity/attachments/fefc0bcb633b45dd8823bd8be43ecefe/boss-answers-scratch-for-fight.diff
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
rm -rf $OUT-tip $OUT-m2 $OUT-tr $OUT-trb
node /tmp/k1/slist.mjs $OUT-tip $FA > /tmp/k1/$T-tip.log 2>&1; echo "$T DRAW TIP EXIT $? $(date -u +%H:%M:%SZ)"
git apply $P; echo "$T NEW LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-n6.ts; echo "$T LAID IS N6 EXIT $?"
cp /tmp/k1/shots-n8.ts src/boss/film/shots.ts
node /tmp/k1/slist.mjs $OUT-m2 $FA > /tmp/k1/$T-m2.log 2>&1; echo "$T DRAW M2 ROWS EXIT $? $(date -u +%H:%M:%SZ)"
cp $TR src/boss/film/shots.ts
node /tmp/k1/slist.mjs $OUT-tr $FB > /tmp/k1/$T-tr.log 2>&1; echo "$T DRAW TRIAL EXIT $? $(date -u +%H:%M:%SZ)"
git apply $B; echo "$T BOSS LAID EXIT $?"
node /tmp/k1/slist.mjs $OUT-trb $FA > /tmp/k1/$T-trb.log 2>&1; echo "$T DRAW TRIAL WITH BOSS EXIT $? $(date -u +%H:%M:%SZ)"
git apply -R $B; echo "$T BOSS UNLAID EXIT $?"
cp /tmp/k1/shots-n6.ts src/boss/film/shots.ts
git apply -R $P; echo "$T NEW UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
