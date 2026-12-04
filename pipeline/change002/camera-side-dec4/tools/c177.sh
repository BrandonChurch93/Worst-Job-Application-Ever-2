cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames 8064,8075,8082,8088,8104,8300 --tier draft --out /tmp/k1/sd1042 > /tmp/k1/c177-draw.log 2>&1; echo "C177 DRAW EXIT $? $(date -u)"
rm -f pipeline/change002/zz-rev.mjs
echo "END $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C177 CHAIN DONE
