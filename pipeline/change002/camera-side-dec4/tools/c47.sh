cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd42*; mkdir -p /tmp/k1/sd420
git checkout HEAD -- src; python3 /tmp/k1/place9j.py 195 495 -130 && python3 /tmp/k1/close9.py 80 && python3 /tmp/k1/o9a.py; echo "C47 EDIT EXIT $?"
node pipeline/change002/zz-off.mjs --format preview --frames 8491 --out /tmp/k1/sd420 --names true > /tmp/k1/c47-n.log 2>&1; echo "C47 NAMES EXIT $?"
git checkout HEAD -- src; echo "C47 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C47 CHAIN DONE
