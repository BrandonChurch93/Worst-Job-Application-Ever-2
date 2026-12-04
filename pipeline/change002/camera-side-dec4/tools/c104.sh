cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
node pipeline/change002/zz-who.mjs --frames 8251 --off boss-look1,beyond --out /tmp/k1/who9 > /tmp/k1/c104-who.log 2>&1; echo "C104 WHO EXIT $?"
echo C104 CHAIN DONE
