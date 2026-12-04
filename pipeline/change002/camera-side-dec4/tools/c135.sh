cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C135 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C135 HOOK EXIT $?"
cp /tmp/k1/zz-kids2.mjs pipeline/change002/zz-kids.mjs
rm -rf /tmp/k1/who19; node pipeline/change002/zz-kids.mjs --frames 9620 --of stand --kid 1 --out /tmp/k1/who19 > /tmp/k1/c135-who.log 2>&1; echo "C135 KIDS EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-kids.mjs
echo "C135 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail /home/user/workspace | tail -1)"
echo C135 CHAIN DONE
