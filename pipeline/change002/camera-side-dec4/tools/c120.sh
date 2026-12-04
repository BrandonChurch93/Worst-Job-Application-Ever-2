cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
rm -rf /tmp/k1/sd952; mkdir -p /tmp/k1/sd952
cmp src/boss/film/shots.ts /tmp/k1/shots-onetree-trial10-a.ts; echo "W21 IS a EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8225,8226,8227,8228,8229 --name bossq --out /tmp/k1/sd952 --tier draft > /tmp/k1/c120-a.log 2>&1; echo "C120 BOSSQ EXIT $?"
for f in 8225 8226 8227 8228 8229; do python3 /tmp/k1/cmpx.py /tmp/k1/sd911/f00$f.png /tmp/k1/sd952/bossq-f00$f.png; echo "C120 CMP $f EXIT $? $(date -u)"; done
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C120 CHAIN DONE
