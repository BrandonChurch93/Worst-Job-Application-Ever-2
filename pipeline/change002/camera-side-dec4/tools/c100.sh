cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 7 + scene hook)"
npx tsc --noEmit -p . > /tmp/k1/c100-tsc.log 2>&1; echo "C100 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd851; mkdir -p /tmp/k1/sd851
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8229,8246,8250,8251 --out /tmp/k1/sd851 --tier draft > /tmp/k1/c100-cuts.log 2>&1; echo "C100 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C100 CHAIN DONE
