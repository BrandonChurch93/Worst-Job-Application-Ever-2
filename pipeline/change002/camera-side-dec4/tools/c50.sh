cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd45*; mkdir -p /tmp/k1/sd450 /tmp/k1/sd451
for v in "0 -30" "1 -15"; do set -- $v
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 $2 && python3 /tmp/k1/close9.py 80; echo "C50 EDIT $2 EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c50-tsc$1.log 2>&1; echo "C50 TSC $2 EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8437,8467,8497,8515 --out /tmp/k1/sd45$1 --tier draft > /tmp/k1/c50-$1.log 2>&1; echo "C50 PREVIEW $2 EXIT $?"
done
git checkout HEAD -- src; echo "C50 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C50 CHAIN DONE
