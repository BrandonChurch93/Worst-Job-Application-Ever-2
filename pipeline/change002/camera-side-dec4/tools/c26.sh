cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in 247 248 249; do rm -rf /tmp/k1/sd$d; mkdir -p /tmp/k1/sd$d; done
python3 /tmp/k1/place9b.py -150 18 15 16 -125 12 30; echo "C26 A EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c26t.log 2>&1; echo "C26 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8320,8340,8356,8357,8400,8450,8515,8683,8689,8695,8701,8707,8713,8719,8725,8731 --out /tmp/k1/sd247 --tier draft > /tmp/k1/c26a.log 2>&1; echo "C26 A EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9b.py -170 14 -25 30 -125 12 30; echo "C26 B EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8320,8340,8356,8357,8400,8450,8515 --out /tmp/k1/sd248 --tier draft > /tmp/k1/c26b.log 2>&1; echo "C26 B EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9b.py -150 8 -55 22 -125 12 30; echo "C26 C EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8357,8400,8450,8515 --out /tmp/k1/sd249 --tier draft > /tmp/k1/c26c.log 2>&1; echo "C26 C EXIT $?"
git checkout HEAD -- src; echo "C26 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C26 CHAIN DONE
