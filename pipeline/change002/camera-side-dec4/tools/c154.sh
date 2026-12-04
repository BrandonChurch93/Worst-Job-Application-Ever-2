cd /tmp/k1/wa9
FR=9103,9226,9433,9434,9626,9627,9628,9629,9630,9631,13148,13149,13732,13792,13852
P=/home/user/.perplexity/attachments/11bf8ad25d5240c2abef25bc9349419d/crater-fight-on-cb4be3a6.patch
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C154 SHOTS IS KEEP EXIT $?"
git diff --stat -- src/pages/step4/index.ts | tail -1
python3 /tmp/k1/camera-pose-hook.py; echo "C154 HOOK EXIT $?"
python3 /tmp/k1/lon.py; echo "C154 LON EXIT $?"
cp /tmp/k1/camera-pose-dump.mjs pipeline/change002/zz-pose.mjs
rm -rf /tmp/k1/pf/K-before /tmp/k1/pf/K-after
node pipeline/change002/zz-pose.mjs --frames $FR --name P --out /tmp/k1/pf/K-before > /tmp/k1/c154-before.log 2>&1; echo "C154 BEFORE DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git apply $P; echo "C154 CRATER PATCH EXIT $?"
node pipeline/change002/zz-pose.mjs --frames $FR --name P --out /tmp/k1/pf/K-after > /tmp/k1/c154-after.log 2>&1; echo "C154 AFTER DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git checkout HEAD -- src/film-order.json src/boss/finish/crater.ts src/cursor/act/aura.ts; rm -f pipeline/change002/zz-pose.mjs
cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C154 SHOTS BACK EXIT $?"
echo "C154 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C154 CHAIN DONE
