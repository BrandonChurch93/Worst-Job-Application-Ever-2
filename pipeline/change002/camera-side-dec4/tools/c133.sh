cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C133 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C133 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
rm -rf /tmp/k1/who17; node pipeline/change002/zz-who.mjs --frames 9620 --names 1 --off arena-lava,arena-fire-standing,arena-fire-smoke-columns,arena-fire-lying,arena-finish,finish-fx,arena-wounds,boss-look1-fx,stand --out /tmp/k1/who17 > /tmp/k1/c133-who.log 2>&1; echo "C133 WHO EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C133 RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail /home/user/workspace | tail -1)"
echo C133 CHAIN DONE
