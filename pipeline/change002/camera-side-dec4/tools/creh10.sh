cd /tmp/k1/reh
P=/tmp/k1/camera-FINAL-on-a4eee659.patch
F=/home/user/.perplexity/attachments/364864eb6a2947dd89c6abb913e25706/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch
B=/home/user/.perplexity/attachments/fefc0bcb633b45dd8823bd8be43ecefe/boss-answers-scratch-for-fight.diff
echo "START $(date -u +%H:%M:%SZ) REH $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "$T FINAL LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-n9.ts; echo "$T LAID IS N9 EXIT $?"
git apply $F; echo "$T FIGHT LAID EXIT $?"
git apply $B; echo "$T BOSS LAID EXIT $?"
cp $TR src/boss/film/shots.ts
if [ -n "$PROBE" ]; then cp $PROBE tests/zz-probe.test.ts; npx vitest run tests/zz-probe.test.ts > /tmp/k1/$T-probe.log 2>&1; echo "$T PROBE EXIT $?"; rm -f tests/zz-probe.test.ts; fi
if [ -n "$FB" ]; then rm -rf $OUT; node /tmp/k1/slist.mjs $OUT $FB > /tmp/k1/$T-tr.log 2>&1; echo "$T DRAW EXIT $? $(date -u +%H:%M:%SZ)"; fi
cp /tmp/k1/shots-n9.ts src/boss/film/shots.ts
git apply -R $B; echo "$T BOSS UNLAID EXIT $?"
git apply -R $F; echo "$T FIGHT UNLAID EXIT $?"
git apply -R $P; echo "$T FINAL UNLAID EXIT $?"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
