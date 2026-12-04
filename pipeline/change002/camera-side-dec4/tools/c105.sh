cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) (the wiring's slam tree 730adf04 + camera rows trial 9 + scene hook) free $(df --output=avail -m / | tail -1)"
npx tsc --noEmit -p . > /tmp/k1/c105-tsc.log 2>&1; echo "C105 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd871; mkdir -p /tmp/k1/sd871
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8229,8242,8246,8250,8251 --out /tmp/k1/sd871 --tier draft > /tmp/k1/c105-cuts.log 2>&1; echo "C105 CUTS EXIT $?"
node pipeline/change002/zz-who.mjs --frames 8242 --off boss-look1,arena --out /tmp/k1/who10 > /tmp/k1/c105-who.log 2>&1; echo "C105 WHO EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C105 CHAIN DONE
