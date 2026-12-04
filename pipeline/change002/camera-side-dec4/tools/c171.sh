cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C171 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C171 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C171 HOOK EXIT $?"
cp /tmp/k1/zz-kids2.mjs pipeline/change002/
rm -rf /tmp/k1/sd1034
node pipeline/change002/zz-kids2.mjs --frames 8398 --box 925,372,960,412 --from 0.1 --named stand --out /tmp/k1/sd1034 > /tmp/k1/c171-kids.log 2>&1; echo "C171 OWN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-kids2.mjs
echo "C171 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C171 SHOTS BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C171 CHAIN DONE
