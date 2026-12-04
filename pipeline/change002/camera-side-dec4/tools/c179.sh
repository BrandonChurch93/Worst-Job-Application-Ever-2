cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c179-tsc.log 2>&1; echo "C179 TSC EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c179-test.log 2>&1; echo "C179 K TESTS EXIT $? $(date -u)"
rm -rf /tmp/k1/sd1043; cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames 8075,8082,8088 --tier draft --out /tmp/k1/sd1043 > /tmp/k1/c179-draw.log 2>&1; echo "C179 DRAW EXIT $? $(date -u)"
rm -f pipeline/change002/zz-rev.mjs
for f in 8075 8082 8088; do cmp /tmp/k1/sd1043/none-f00$f.png /tmp/k1/sd1042/none-f00$f.png; echo "C179 FRAME $f SAME AS BEFORE THE AMEND EXIT $?"; done
echo "END dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo C179 CHAIN DONE
