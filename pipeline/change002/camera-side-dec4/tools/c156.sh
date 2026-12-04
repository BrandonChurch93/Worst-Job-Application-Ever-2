cd /tmp/k1/wa9
T3=/home/user/.perplexity/attachments/eaf109723afb4344aa1e137c2344dd16/fight-arc-trial-3-on-489248d3.patch
T4=/home/user/.perplexity/attachments/0652ac728f034de2bcfda75f21dd0f69/fight-arc-trial-4-on-489248d3.patch
lay() { git checkout HEAD -- src/boss/fight/choreo.ts src/boss/fight/fx.ts src/boss/fight/score.ts src/cursor/film/blows.ts; rm -f src/boss/fight/calls.ts; git apply $1; }
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
lay $T3; echo "C156 TRIAL 3 LAID EXIT $?"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C156 SHOTS IS KEEP EXIT $?"
git diff --stat -- src/pages/step4/index.ts | tail -1
python3 /tmp/k1/camera-pose-hook.py; echo "C156 HOOK EXIT $?"
python3 /tmp/k1/lon.py; echo "C156 LON EXIT $?"
cp /tmp/k1/camera-pose-dump.mjs pipeline/change002/zz-pose.mjs
rm -rf /tmp/k1/pf/F-9440 /tmp/k1/pf/F-9560
node pipeline/change002/zz-pose.mjs --frames 9440 --name P --out /tmp/k1/pf/F-9440 > /tmp/k1/c156-9440.log 2>&1; echo "C156 ALONE 9440 EXIT $? $(date -u)"
node pipeline/change002/zz-pose.mjs --frames 9560 --name P --out /tmp/k1/pf/F-9560 > /tmp/k1/c156-9560.log 2>&1; echo "C156 ALONE 9560 EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-pose.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C156 SHOTS BACK EXIT $?"
lay $T4; echo "C156 TRIAL 4 BACK EXIT $?"
echo "C156 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C156 CHAIN DONE
