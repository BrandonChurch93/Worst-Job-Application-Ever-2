cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 6 + scene hook)"
npx tsc --noEmit -p . > /tmp/k1/c98-tsc.log 2>&1; echo "C98 TSC EXIT $? $(date -u)"
mkdir -p /tmp/k1/sd841
node pipeline/change002/zz-cuts.mjs --format preview --frames 8225,8227,8228,8230,8231,8232,8234,8238,8240,8242,8244,8245,8247,8249,8252 --out /tmp/k1/sd841 --tier draft > /tmp/k1/c98-cuts.log 2>&1; echo "C98 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C98 CHAIN DONE
