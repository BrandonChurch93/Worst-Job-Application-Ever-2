cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 5 + scene hook)"
npx tsc --noEmit -p . > /tmp/k1/c96-tsc.log 2>&1; echo "C96 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd831; mkdir -p /tmp/k1/sd831
node pipeline/change002/zz-cuts.mjs --format preview --frames 8224,8225,8226,8227,8228,8229,8230,8231,8232,8234,8236,8238,8240,8242,8243,8244,8245,8246,8247,8248,8249,8250,8251 --out /tmp/k1/sd831 --tier draft > /tmp/k1/c96-cuts.log 2>&1; echo "C96 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C96 CHAIN DONE
