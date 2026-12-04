cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
npx tsc --noEmit -p . > /tmp/k1/c103-tsc.log 2>&1; echo "C103 TSC EXIT $? $(date -u)"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8229,8231 --out /tmp/k1/sd862 --tier draft > /tmp/k1/c103-cuts.log 2>&1; echo "C103 CUTS EXIT $?"
cmp /tmp/k1/sd862/f008229.png /tmp/k1/sd861/f008229.png; echo "C103 CMP 8229 EXIT $?"
cmp /tmp/k1/sd862/f008231.png /tmp/k1/sd861/f008231.png; echo "C103 CMP 8231 EXIT $?"
echo C103 CHAIN DONE
