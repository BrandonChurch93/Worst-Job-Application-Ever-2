cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C168 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C168 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C168 HOOK EXIT $?"
cp /tmp/k1/zz-mask.mjs pipeline/change002/zz-mask.mjs
rm -rf /tmp/k1/sd1030 /tmp/k1/sd1031
node pipeline/change002/zz-mask.mjs --frames 8076,8082,8087 --out /tmp/k1/sd1030 > /tmp/k1/c168-warn.log 2>&1; echo "C168 WARN EXIT $? $(date -u)"
node pipeline/change002/zz-mask.mjs --frames 9650,9655 --out /tmp/k1/sd1031 > /tmp/k1/c168-rim.log 2>&1; echo "C168 RIM EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-mask.mjs
echo "C168 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C168 CHAIN DONE
