cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -30 > /dev/null && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/via9.py "$(cat /tmp/k1/c55.S)" "$(cat /tmp/k1/c55.E)" "$(cat /tmp/k1/c55.C)" && python3 /tmp/k1/hook9.py; echo "C57 EDIT EXIT $?"
npx tsc --noEmit -p .; T=$?; echo "C57 TSC EXIT $T"; grep -q "C57 EDIT EXIT 0" /tmp/k1/c57.log || { git checkout HEAD -- src; echo C57 STOPPED; echo C57 CHAIN DONE; exit 1; }
rm -rf /tmp/k1/sd510; mkdir -p /tmp/k1/sd510
node pipeline/change002/zz-var.mjs --format preview --list /tmp/k1/c56.json --out /tmp/k1/sd510 --tier draft > /tmp/k1/c57-pre.log 2>&1; echo "C57 PREVIEW EXIT $?"
git checkout HEAD -- src; echo "C57 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C57 CHAIN DONE
