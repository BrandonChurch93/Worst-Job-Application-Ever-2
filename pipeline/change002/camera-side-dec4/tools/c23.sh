cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd239; mkdir -p /tmp/k1/sd239
python3 /tmp/k1/topr.py "row('zz-top', 8400, 8401, { on: 'arrow', at: [290, 430], lift: 0, az: -90, el: 86, tall: 420, fov: 30, drop: 0 })"; echo "C23 TOPR EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --frames 8400 --out /tmp/k1/sd239 --tier draft > /tmp/k1/c23a.log 2>&1; echo "C23 TOP EXIT $?"
git checkout HEAD -- src; echo "C23 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C23 CHAIN DONE
