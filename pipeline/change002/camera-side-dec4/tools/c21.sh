cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd233 /tmp/k1/sd234; mkdir -p /tmp/k1/sd233 /tmp/k1/sd234
git checkout -q --detach b1c790b8; echo "C21 CHECKOUT 14 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 9990,10030,10250,10330 --out /tmp/k1/sd233 --tier draft > /tmp/k1/c21a.log 2>&1; echo "C21 J14 EXIT $?"
git checkout -q --detach cb4be3a6; echo "C21 CHECKOUT 15 EXIT $? $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 9990,10030,10250,10330 --out /tmp/k1/sd234 --tier draft > /tmp/k1/c21b.log 2>&1; echo "C21 J15 EXIT $?"
git checkout -q scratch/j21; echo "C21 CHECKOUT J21 EXIT $? $(git rev-parse --short=8 HEAD) $(git branch --show-current)"
echo "dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C21 CHAIN DONE
