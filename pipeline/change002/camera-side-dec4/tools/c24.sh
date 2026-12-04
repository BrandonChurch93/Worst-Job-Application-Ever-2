cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd240 /tmp/k1/sd241; mkdir -p /tmp/k1/sd240 /tmp/k1/sd241
python3 /tmp/k1/place9.py 200 458; echo "C24 PLACE EXIT $?"
git diff --stat | tail -3
node pipeline/change002/zz-cuts.mjs --format preview --frames 8401,8621 --out /tmp/k1/sd241 --tier draft > /tmp/k1/c24a.log 2>&1; echo "C24 TOP EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8236,8240,8244,8248,8250,8252,8256,8262,8300,8320,8340,8357,8400,8450,8516,8560,8620,8680,8690,8700 --out /tmp/k1/sd240 --tier draft > /tmp/k1/c24b.log 2>&1; echo "C24 FILM EXIT $?"
git checkout HEAD -- src; echo "C24 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C24 CHAIN DONE
