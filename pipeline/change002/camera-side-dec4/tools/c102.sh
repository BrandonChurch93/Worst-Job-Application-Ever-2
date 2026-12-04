cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (the wiring's slam tree 730adf04 + camera rows try 8 + scene hook) free $(df --output=avail -m / | tail -1)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8225,8226,8227,8228,8230,8231,8232,8234,8236,8238,8240,8242,8243,8244,8245,8246,8247,8248,8252 --out /tmp/k1/sd861 --tier draft > /tmp/k1/c102-cuts.log 2>&1; echo "C102 CUTS EXIT $?"
node pipeline/change002/zz-who.mjs --frames 8251 --off arena,arena-ground,arena-finish,arena-wreck,arena-wounds --out /tmp/k1/who8 > /tmp/k1/c102-who.log 2>&1; echo "C102 WHO EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C102 CHAIN DONE
