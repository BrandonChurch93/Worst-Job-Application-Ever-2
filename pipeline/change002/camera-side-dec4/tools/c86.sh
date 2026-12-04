cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ')"
python3 /tmp/k1/lon.py; echo "C86 EDIT1 EXIT $?"
git apply /tmp/k1/room-way4b.patch; echo "C86 SET R4 EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd731 --tier draft --frames 13346,13382,13411 --name R4 > /tmp/k1/c86-r0.log 2>&1; echo "C86 R4 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts
git checkout HEAD -- src/film-order.json; echo "C86 RESTORE1 EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C86 CHAIN DONE
