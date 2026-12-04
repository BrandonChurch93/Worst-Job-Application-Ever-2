cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C170 SHOTS IS KEEP EXIT $?"
python3 /tmp/k1/lon.py; echo "C170 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C170 HOOK EXIT $?"
cp /tmp/k1/zz-own2.mjs pipeline/change002/
rm -rf /tmp/k1/sd1033
node pipeline/change002/zz-own2.mjs --frames 8398 --box 925,372,960,412 --min 60 --out /tmp/k1/sd1033 > /tmp/k1/c170-own.log 2>&1; echo "C170 OWN EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-own2.mjs
echo "C170 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C170 SHOTS BACK EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C170 CHAIN DONE
