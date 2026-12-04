cd /tmp/k1/wslam
echo "START $(date -u +%H:%M:%SZ) WSLAM $(git rev-parse --short=8 HEAD) branch $(git branch --show-current) dirty [$(git status --short | tr '\n' ' ')] free $(df --output=avail -m / | tail -1)"
cp /tmp/k1/w21/pipeline/change002/zz-cuts.mjs pipeline/change002/zz-cuts.mjs
rm -rf /tmp/k1/sd961; mkdir -p /tmp/k1/sd961
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8235,8238,8247 --out /tmp/k1/sd961 --tier draft > /tmp/k1/c122-cuts.log 2>&1; echo "C122 CUTS EXIT $? $(date -u)"
rm -f pipeline/change002/zz-cuts.mjs
echo "C122 CLEAN: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C122 CHAIN DONE
