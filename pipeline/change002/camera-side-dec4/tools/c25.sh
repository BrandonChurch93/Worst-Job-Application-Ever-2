cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
for d in 242 243 244 245 246; do rm -rf /tmp/k1/sd$d; mkdir -p /tmp/k1/sd$d; done
node pipeline/change002/zz-cuts.mjs --format preview --frames 8244,8250,8252,8256 --out /tmp/k1/sd242 --tier draft > /tmp/k1/c25a.log 2>&1; echo "C25 BEFORE EXIT $?"
python3 /tmp/k1/place9.py 200 458; echo "C25 PLACE EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8683,8689,8695,8701,8707,8713,8719,8725,8731 --out /tmp/k1/sd243 --tier draft > /tmp/k1/c25b.log 2>&1; echo "C25 RISE EXIT $?"
python3 /tmp/k1/var9.py 200 458 -125 12 30; echo "C25 V1 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8560,8620,8680 --out /tmp/k1/sd244 --tier draft > /tmp/k1/c25c.log 2>&1; echo "C25 V1 EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9.py 200 458; python3 /tmp/k1/var9.py 200 458 -80 28 34; echo "C25 V3 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8560,8620,8680 --out /tmp/k1/sd245 --tier draft > /tmp/k1/c25d.log 2>&1; echo "C25 V3 EXIT $?"
git checkout HEAD -- src; python3 /tmp/k1/place9.py 200 458; python3 /tmp/k1/var9.py 200 458 -145 12 30; echo "C25 V4 EDIT EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8516,8560,8620,8680 --out /tmp/k1/sd246 --tier draft > /tmp/k1/c25e.log 2>&1; echo "C25 V4 EXIT $?"
git checkout HEAD -- src; echo "C25 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C25 CHAIN DONE
