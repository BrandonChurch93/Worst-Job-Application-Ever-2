cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "$T SHOTS IS KEEP EXIT $?"
cp /tmp/k1/path-noguard.ts src/boss/film/path.ts
python3 /tmp/k1/lon.py; echo "$T LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "$T HOOK EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/zz-rev.mjs
rm -rf $OUT
git apply -p1 /home/user/.perplexity/attachments/4f12fe12082b4bdda893c53a798cfce0/wreck-1-stump-face.patch; echo "$T WRECK LAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8) stands $(md5sum < src/arena/wounds/stands.ts | cut -c1-8)"
[ -n "$MOVE" ] && sed -i "s/stop: \[256, 384\] as const/stop: [$MOVE, 384] as const/" src/cursor/act/pain.ts && sed -i "s/\[at(8250), 256, 384, .line.\], \[at(8689), 256, 384\]/[at(8250), $MOVE, 384, 'line'], [at(8689), $MOVE, 384]/" src/pages/step4/script.ts; echo "$T MOVE [$MOVE] pain $(grep -c "stop: \[$MOVE, 384\]" src/cursor/act/pain.ts) script $(grep -c "at(8250), $MOVE, 384, .line.\], \[at(8689), $MOVE, 384\]" src/pages/step4/script.ts)"
cp $SHOTS src/boss/film/shots.ts; echo "$T SHOTS $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
node pipeline/change002/zz-rev.mjs --frames $FR --tier draft $HIM --out $OUT > /tmp/k1/$T-draw.log 2>&1; echo "$T DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git checkout HEAD -- src/film-order.json src/shell/view.ts src/boss/film/path.ts src/cursor/act/pain.ts src/pages/step4/script.ts; rm -f pipeline/change002/zz-rev.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
git apply -R -p1 /home/user/.perplexity/attachments/4f12fe12082b4bdda893c53a798cfce0/wreck-1-stump-face.patch; echo "$T WRECK UNLAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8) stands $(md5sum < src/arena/wounds/stands.ts | cut -c1-8)"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] keep $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
