cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) branch $(git branch --show-current) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
python3 /tmp/k1/lon.py; echo "C167 LON EXIT $?"
cp /tmp/k1/zz-run.mjs pipeline/change002/
rm -rf /tmp/k1/sd1029
node pipeline/change002/zz-run.mjs --run 9590-9590 --out /tmp/k1/sd1029 > /tmp/k1/c167-draw.log 2>&1; echo "C167 DRAW 9590 EXIT $? $(date -u)"
rm -f pipeline/change002/zz-run.mjs; git checkout HEAD -- src/film-order.json
echo "C167 CLEAN: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C167 CHAIN DONE
