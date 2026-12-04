cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C155 SHOTS IS KEEP EXIT $?"
git diff --stat -- src/pages/step4/index.ts | tail -1
python3 /tmp/k1/lon.py; echo "C155 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C155 HOOK EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/zz-rev.mjs
rm -rf /tmp/k1/sd1017 /tmp/k1/sd1018
node pipeline/change002/zz-rev.mjs --frames 9631 --tier review --him 1 --out /tmp/k1/sd1017 > /tmp/k1/c155-9631.log 2>&1; echo "C155 REVIEW 9631 EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
node pipeline/change002/zz-rev.mjs --frames 9613 --tier review --out /tmp/k1/sd1018 > /tmp/k1/c155-9613.log 2>&1; echo "C155 REVIEW 9613 EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-rev.mjs
echo "C155 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C155 CHAIN DONE
