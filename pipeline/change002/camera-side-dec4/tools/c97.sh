cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 6 + scene hook)"
npx tsc --noEmit -p . > /tmp/k1/c97-tsc.log 2>&1; echo "C97 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd841; mkdir -p /tmp/k1/sd841
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8229,8236,8243,8246,8248,8250,8251 --out /tmp/k1/sd841 --tier draft > /tmp/k1/c97-cuts.log 2>&1; echo "C97 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C97 CHAIN DONE
