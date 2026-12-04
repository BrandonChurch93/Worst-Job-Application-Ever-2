cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 4)"
npx tsc --noEmit -p . > /tmp/k1/c94-tsc.log 2>&1; echo "C94 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd821; mkdir -p /tmp/k1/sd821
node pipeline/change002/zz-cuts.mjs --format preview --frames 8224,8225,8226,8227,8228,8229,8230,8231,8232,8233,8234,8236,8238,8240,8242,8243,8244,8246,8248,8250,8251 --out /tmp/k1/sd821 --tier draft > /tmp/k1/c94-cuts.log 2>&1; echo "C94 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C94 CHAIN DONE
