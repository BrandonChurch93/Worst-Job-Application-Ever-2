cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
for f in 8229 8246; do node pipeline/change002/zz-who.mjs --frames $f --off arena-wreck,arena-wounds,arena-lava,boss-look1-fx --out /tmp/k1/who6 > /tmp/k1/c99-$f.log 2>&1; echo "C99 WHO $f EXIT $?"; done
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C99 CHAIN DONE
