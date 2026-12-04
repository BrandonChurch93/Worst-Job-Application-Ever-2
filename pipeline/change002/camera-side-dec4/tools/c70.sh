cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C70 EDIT EXIT $?"
grep -q "C70 EDIT EXIT 0" /tmp/k1/c70.log || { git checkout HEAD -- src/film-order.json; echo C70 STOPPED; echo C70 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd621; mkdir -p /tmp/k1/sd621
node pipeline/change002/zz-cuts.mjs --format preview --frames 9603,9605,9607,9609,9611,9613 --out /tmp/k1/sd621 --tier draft > /tmp/k1/c70-pre.log 2>&1; echo "C70 PREVIEW EXIT $?"
git checkout HEAD -- src/film-order.json; echo "C70 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C70 CHAIN DONE
