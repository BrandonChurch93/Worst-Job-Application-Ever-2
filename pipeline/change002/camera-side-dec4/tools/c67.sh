cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/hook9.py; echo "C67 EDIT EXIT $?"
grep -q "C67 EDIT EXIT 0" /tmp/k1/c67.log || { git checkout HEAD -- src; echo C67 STOPPED; echo C67 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd591; mkdir -p /tmp/k1/sd591
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c67.json --out /tmp/k1/sd591 --tier draft > /tmp/k1/c67-var.log 2>&1; echo "C67 VAR EXIT $?"
git checkout HEAD -- src; echo "C67 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C67 CHAIN DONE
