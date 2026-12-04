cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) dirty $(git status --short | grep -v '^??' | tr '\n' ' ') free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C106 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C106 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
git apply /tmp/k1/room-way4b.patch; echo "C106 SET R4 EXIT $?"
node pipeline/change002/zz-who.mjs --frames 13411 --names 1 --off arena,boss-look1,arena-wounds,arena-wreck,arena-finish --out /tmp/k1/who11 > /tmp/k1/c106-who.log 2>&1; echo "C106 WHO EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --out /tmp/k1/sd881 --tier draft --frames 13346,13411 --name R4hd > /tmp/k1/c106-hd.log 2>&1; echo "C106 HD EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts
git apply /tmp/k1/room-way5.patch; echo "C106 SET R5 EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd881 --tier draft --frames 13346,13382,13411 --name R5 > /tmp/k1/c106-r5.log 2>&1; echo "C106 R5 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C106 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C106 CHAIN DONE
