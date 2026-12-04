cd /tmp/k1/wfl
echo "START $(date -u +%H:%M:%SZ) WFL $(git rev-parse --short=8 HEAD) branch $(git branch --show-current) dirty [$(git status --short | tr '\n' ' ')] free $(df --output=avail -m / | tail -1)"
cp /home/user/workspace/wja/pipeline/change002/zz-cuts.mjs pipeline/change002/zz-cuts.mjs
python3 /tmp/k1/lon.py; echo "C131 LON EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 9620,9656 --name C2 --out /tmp/k1/sd981 --tier draft > /tmp/k1/c131-cuts.log 2>&1; echo "C131 CUTS EXIT $? $(date -u)"
rm -f pipeline/change002/zz-cuts.mjs; git checkout HEAD -- src/film-order.json
echo "C131 CLEAN: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C131 CHAIN DONE
