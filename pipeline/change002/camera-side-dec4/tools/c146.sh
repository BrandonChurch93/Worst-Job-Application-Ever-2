cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts
python3 /tmp/k1/lon.py; echo "C146 LON EXIT $?"
python3 /tmp/k1/camera-pose-hook.py; echo "C146 HOOK EXIT $?"
npx tsc --noEmit -p .; echo "C146 TSC EXIT $?"
cp /tmp/k1/camera-pose-dump.mjs pipeline/change002/zz-pose.mjs
rm -rf /tmp/k1/sd1011
node pipeline/change002/zz-pose.mjs --frames 9630,9480,9700 --name B --out /tmp/k1/sd1011 > /tmp/k1/c146-pose.log 2>&1; echo "C146 POSE EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-pose.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C146 SHOTS BACK EXIT $?"
echo "C146 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C146 CHAIN DONE
