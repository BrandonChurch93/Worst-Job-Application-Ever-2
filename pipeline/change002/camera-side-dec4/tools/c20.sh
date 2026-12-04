cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd230 /tmp/k1/sd231 /tmp/k1/sd232; mkdir -p /tmp/k1/sd230 /tmp/k1/sd231 /tmp/k1/sd232
git checkout -q --detach b1c790b8; echo "C20 CHECKOUT 14 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10238,10270,10300,10340,10370,10399 --out /tmp/k1/sd230 --tier draft > /tmp/k1/c20a.log 2>&1; echo "C20 J14 EXIT $?"
git checkout -q --detach cb4be3a6; echo "C20 CHECKOUT 15 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 10238,10270,10300,10340,10370,10399 --out /tmp/k1/sd231 --tier draft > /tmp/k1/c20b.log 2>&1; echo "C20 J15 EXIT $?"
git checkout -q scratch/j21; echo "C20 CHECKOUT J21 EXIT $? $(git rev-parse --short=8 HEAD) $(git branch --show-current)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8320,8340,8357,8400,8450,8516,8560,8620,8680 --out /tmp/k1/sd232 --tier draft > /tmp/k1/c20c.log 2>&1; echo "C20 LIES EXIT $?"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C20 CHAIN DONE
