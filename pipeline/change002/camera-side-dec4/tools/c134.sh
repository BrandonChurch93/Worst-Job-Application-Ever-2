cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C134 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C134 HOOK EXIT $?"
cp /tmp/k1/zz-kids.mjs pipeline/change002/zz-kids.mjs
rm -rf /tmp/k1/who18; node pipeline/change002/zz-kids.mjs --frames 9620 --of stand --out /tmp/k1/who18 > /tmp/k1/c134-who.log 2>&1; echo "C134 KIDS EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-kids.mjs
echo "C134 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail /home/user/workspace | tail -1)"
echo C134 CHAIN DONE
