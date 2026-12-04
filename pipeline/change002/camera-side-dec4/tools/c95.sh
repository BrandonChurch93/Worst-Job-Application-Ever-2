cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) one tree 730adf04 + rows try 4 + scene hook"
for f in 8229 8230 8243; do
node pipeline/change002/zz-who.mjs --frames $f --off arena-lava,arena-wounds,arena-wreck,boss-look1-fx --out /tmp/k1/who > /tmp/k1/c95-$f.log 2>&1; echo "C95 $f EXIT $?"; grep "^off" /tmp/k1/c95-$f.log | tr '\n' ';'; echo
done
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C95 CHAIN DONE
