cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) J24 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C123 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C123 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
git apply /tmp/k1/room-way6.patch; echo "C123 SET R6 EXIT $?"
rm -rf /tmp/k1/who14; node pipeline/change002/zz-who.mjs --frames 13411 --names 1 --off arena,arena-wounds,arena-wreck,arena-finish,arena-lava,boss-look1,boss-look1-fx,finish,stand,finish-fx,finish-quake,power-crater --out /tmp/k1/who14 > /tmp/k1/c123-who.log 2>&1; echo "C123 WHO EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C123 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C123 CHAIN DONE
