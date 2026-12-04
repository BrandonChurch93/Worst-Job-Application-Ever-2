cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (try 8 + hook laid)"
rm -rf /tmp/k1/sd781; mkdir -p /tmp/k1/sd781
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c90.json --out /tmp/k1/sd781 --tier draft > /tmp/k1/c90-var.log 2>&1; echo "C90 VAR EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C90 CHAIN DONE
