cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C143 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C143 HOOK EXIT $?"
cp /tmp/k1/zz-mask.mjs pipeline/change002/zz-mask.mjs
grep -n "  A9:" src/boss/film/shots.ts
rm -rf /tmp/k1/sd1008
node pipeline/change002/zz-mask.mjs --frames 9626,9630,9631,9634,9642,9650,9655 --out /tmp/k1/sd1008 > /tmp/k1/c143-mask.log 2>&1; echo "C143 MASK EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-mask.mjs
echo "C143 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C143 CHAIN DONE
