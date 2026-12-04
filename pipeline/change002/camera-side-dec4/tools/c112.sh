cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C112 LON EXIT $?"
git apply /tmp/k1/room-way10.patch; echo "C112 SET R10 EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd901 --tier draft --frames 13346,13411 --name R10 > /tmp/k1/c112-r6.log 2>&1; echo "C112 R10 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json
echo "C112 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C112 CHAIN DONE
