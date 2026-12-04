cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in 256 257 258; do rm -rf /tmp/k1/sd$d; mkdir -p /tmp/k1/sd$d; done
python3 /tmp/k1/place9d.py -170 14 -55 34 -125 12 30; echo "C30 A EDIT EXIT $?"
npx tsc --noEmit -p . > /tmp/k1/c30t.log 2>&1; echo "C30 TSC EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8244,8250,8256,8262,8300,8320,8356,8357,8450,8515,8516,8560,8620,8680,8683,8695,8707,8713,8719,8725,8731 --out /tmp/k1/sd256 --tier draft > /tmp/k1/c30a.log 2>&1; echo "C30 A EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9d.py -170 14 -55 34 -145 12 30; echo "C30 B EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8620,8683,8695 --out /tmp/k1/sd257 --tier draft > /tmp/k1/c30b.log 2>&1; echo "C30 B EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9d.py -170 14 -55 34 -160 12 30; echo "C30 C EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8620,8683,8695 --out /tmp/k1/sd258 --tier draft > /tmp/k1/c30c.log 2>&1; echo "C30 C EXIT $?"
git checkout HEAD -- src; echo "C30 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C30 CHAIN DONE
