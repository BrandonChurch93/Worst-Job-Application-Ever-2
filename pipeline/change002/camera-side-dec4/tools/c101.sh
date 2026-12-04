cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 8 + scene hook)"
npx tsc --noEmit -p . > /tmp/k1/c101-tsc.log 2>&1; echo "C101 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd861; mkdir -p /tmp/k1/sd861
node pipeline/change002/zz-cuts.mjs --format preview --frames 8229,8250,8251 --out /tmp/k1/sd861 --tier draft > /tmp/k1/c101-cuts.log 2>&1; echo "C101 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C101 CHAIN DONE
