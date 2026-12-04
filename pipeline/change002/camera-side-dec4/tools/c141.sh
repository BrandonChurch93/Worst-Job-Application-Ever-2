cd /tmp/k1/wa9
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
cp /home/user/workspace/wja/pipeline/change002/zz-cuts.mjs pipeline/change002/zz-cuts.mjs
python3 /tmp/k1/lon.py; echo "C141 LON EXIT $?"
grep -n "  A9:" src/boss/film/shots.ts
rm -rf /tmp/k1/sd1006; mkdir -p /tmp/k1/sd1006
node pipeline/change002/zz-cuts.mjs --format preview --frames 9626,9630,9631,9634,9642,9650,9655,9656 --name V5 --out /tmp/k1/sd1006 --tier draft > /tmp/k1/c141-cuts.log 2>&1; echo "C141 CUTS EXIT $? $(date -u)"
rm -f pipeline/change002/zz-cuts.mjs; git checkout HEAD -- src/film-order.json
echo "C141 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C141 CHAIN DONE
