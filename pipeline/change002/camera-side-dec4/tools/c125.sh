cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C125 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C125 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
git apply /tmp/k1/room-way6.patch; echo "C125 SET R6 EXIT $?"
rm -rf /tmp/k1/who15; node pipeline/change002/zz-who.mjs --frames 13411 --off boss-button,look1-gun,boss-look1-shade,thigh.0,thigh.1,thigh.2,thigh.3,shin.0,shin.1,shin.2,shin.3,foot.0,foot.1,foot.2,foot.3 --out /tmp/k1/who15 > /tmp/k1/c125-who.log 2>&1; echo "C125 WHO EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C125 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C125 CHAIN DONE
