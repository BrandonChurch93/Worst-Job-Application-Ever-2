cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C126 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C126 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
git apply /tmp/k1/room-way6.patch; echo "C126 SET R6 EXIT $?"
rm -rf /tmp/k1/who16; node pipeline/change002/zz-who.mjs --format hd --frames 13411 --off look1-gun --out /tmp/k1/who16 > /tmp/k1/c126-who.log 2>&1; echo "C126 WHO EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C126 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C126 CHAIN DONE
