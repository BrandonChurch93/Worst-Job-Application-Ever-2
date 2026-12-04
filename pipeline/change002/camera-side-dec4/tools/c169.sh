cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C169 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C169 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C169 HOOK EXIT $?"
cp /tmp/k1/zz-mask.mjs pipeline/change002/zz-mask.mjs
rm -rf /tmp/k1/sd1032
node pipeline/change002/zz-mask.mjs --frames 8392,8398,8403 --out /tmp/k1/sd1032 > /tmp/k1/c169-warn.log 2>&1; echo "C169 WARN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-mask.mjs
echo "C169 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C169 CHAIN DONE
