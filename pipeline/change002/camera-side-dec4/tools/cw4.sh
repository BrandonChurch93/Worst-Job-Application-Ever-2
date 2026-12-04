cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "$T SHOTS IS KEEP EXIT $?"
cp /tmp/k1/path-noguard.ts src/boss/film/path.ts
python3 /tmp/k1/lon.py; echo "$T LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "$T HOOK EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/zz-rev.mjs
git apply -p1 /home/user/.perplexity/attachments/4f12fe12082b4bdda893c53a798cfce0/wreck-1-stump-face.patch; echo "$T WRECK LAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8) stands $(md5sum < src/arena/wounds/stands.ts | cut -c1-8)"
git apply -p1 --exclude='tests/*' /home/user/.perplexity/attachments/6a9ebe14026f400b8654a7f4382049db/wreck-3b-top-out-of-rest.patch; echo "$T WRECK 3b LAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8)"
cp $SHOTS src/boss/film/shots.ts; echo "$T SHOTS $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
cp /home/user/.perplexity/attachments/6a9ebe14026f400b8654a7f4382049db/wreck-probe-top-out-of-rest.test.ts tests/; npx vitest run tests/wreck-probe-top-out-of-rest.test.ts > /tmp/k1/$T-probe.log 2>&1; echo "$T PROBE EXIT $?"; rm -f tests/wreck-probe-top-out-of-rest.test.ts
git checkout HEAD -- src/film-order.json src/shell/view.ts src/boss/film/path.ts; rm -f pipeline/change002/zz-rev.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
git apply -R -p1 --exclude='tests/*' /home/user/.perplexity/attachments/6a9ebe14026f400b8654a7f4382049db/wreck-3b-top-out-of-rest.patch; echo "$T WRECK 3b UNLAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8)"
git apply -R -p1 /home/user/.perplexity/attachments/4f12fe12082b4bdda893c53a798cfce0/wreck-1-stump-face.patch; echo "$T WRECK UNLAID EXIT $? cuts $(md5sum < src/arena/wounds/cuts.ts | cut -c1-8) stands $(md5sum < src/arena/wounds/stands.ts | cut -c1-8)"
echo "$T RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] keep $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo $T CHAIN DONE
