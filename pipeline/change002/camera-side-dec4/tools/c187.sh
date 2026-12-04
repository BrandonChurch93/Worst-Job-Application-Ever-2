cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C187 SHOTS IS KEEP EXIT $?"
cp /tmp/k1/path-noguard.ts src/boss/film/path.ts
python3 /tmp/k1/lon.py; echo "C187 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C187 HOOK EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/zz-rev.mjs
rm -rf /tmp/k1/sd1051 /tmp/k1/sd1052
cp /tmp/k1/shots-ft-a9in.ts src/boss/film/shots.ts
node pipeline/change002/zz-rev.mjs --frames 9629,9631,9646,9654 --tier draft --him 1 --out /tmp/k1/sd1051 > /tmp/k1/c187-in.log 2>&1; echo "C187 A9 IN DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cp /tmp/k1/wwarn/src/boss/film/shots.ts src/boss/film/shots.ts
node pipeline/change002/zz-rev.mjs --frames 9599,9615,9629,9649 --tier draft --him 1 --out /tmp/k1/sd1052 > /tmp/k1/c187-out.log 2>&1; echo "C187 A9 OUT DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git checkout HEAD -- src/film-order.json src/shell/view.ts src/boss/film/path.ts; rm -f pipeline/change002/zz-rev.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts
echo "C187 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] keep $(md5sum < src/boss/film/shots.ts | cut -c1-8)"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C187 CHAIN DONE
