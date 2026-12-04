cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) HEAD $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
rm -rf /tmp/k1/sd1050
python3 /tmp/k1/lon.py; echo "C186 LON EXIT $?"
cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames 13900 --tier draft --out /tmp/k1/sd1050 > /tmp/k1/c186-draw.log 2>&1; echo "C186 DRAW EXIT $? $(date -u)"
git checkout HEAD -- src/film-order.json; rm -f pipeline/change002/zz-rev.mjs
cmp -s /tmp/k1/sd1050/none-f013900.png /tmp/k1/sd1049/none-f013900.png; echo "C186 CHANGE ALONE TWICE SAME EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1) dirty [$(git status --short | tr '\n' ' ')]"
echo C186 CHAIN DONE
