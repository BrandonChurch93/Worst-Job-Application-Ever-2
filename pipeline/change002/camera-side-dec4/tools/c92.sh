cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l) (try 8 + hook + slam rows I3 laid)"
rm -rf /tmp/k1/sd801; mkdir -p /tmp/k1/sd801
node pipeline/change002/zz-cuts.mjs --format preview --frames 8228,8229,8230,8231,8232,8233,8234,8236,8238,8240,8242,8243,8244,8246,8248,8250,8251 --out /tmp/k1/sd801 --tier draft > /tmp/k1/c92-cuts.log 2>&1; echo "C92 CUTS EXIT $?"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C92 CHAIN DONE
