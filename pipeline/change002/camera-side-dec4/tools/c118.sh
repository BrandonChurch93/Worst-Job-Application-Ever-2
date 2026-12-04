cd /tmp/k1/w21
cp /tmp/k1/shots-onetree-trial10-a.ts src/boss/film/shots.ts
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) (slam tree 730adf04 + camera rows trial 10 with on boss) free $(df --output=avail -m / | tail -1)"
rm -rf /tmp/k1/sd931; mkdir -p /tmp/k1/sd931
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8234 --out /tmp/k1/sd931 --tier draft > /tmp/k1/c118-cuts.log 2>&1; echo "C118 CUTS EXIT $?"
cp /tmp/k1/shots-onetree-trial10.ts src/boss/film/shots.ts; echo "C118 W21 ON TRIAL 10 EXIT $?"
cmp /tmp/k1/sd931/f008226.png /tmp/k1/sd911/f008226.png; echo "C118 CMP 8226 EXIT $?"
cd /home/user/workspace/wja
echo "J24 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
python3 /tmp/k1/lon.py; echo "C118 LON EXIT $?"
python3 /tmp/k1/o9a.py; echo "C118 HOOK EXIT $?"
cp /tmp/k1/w21/pipeline/change002/zz-who.mjs pipeline/change002/zz-who.mjs
git apply /tmp/k1/room-way6.patch; echo "C118 SET R6 EXIT $?"
node pipeline/change002/zz-who.mjs --frames 13411 --off stand-plane --out /tmp/k1/who13 > /tmp/k1/c118-who.log 2>&1; echo "C118 WHO EXIT $?"
node pipeline/change002/zz-cuts.mjs --format hd --out /tmp/k1/sd941 --tier draft --frames 13346,13411 --name R6hd > /tmp/k1/c118-hd.log 2>&1; echo "C118 HD EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --out /tmp/k1/sd891 --tier draft --frames 13359,13372,13385,13398 --name R6 > /tmp/k1/c118-r6.log 2>&1; echo "C118 R6 EXIT $?"
git checkout HEAD -- src/boss/finish/camera.ts src/film-order.json src/shell/view.ts; rm -f pipeline/change002/zz-who.mjs
echo "C118 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | tr '\n' ' ') same $(git diff | cmp -s - /tmp/k1/j23-wip.patch && echo yes || echo NO)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C118 CHAIN DONE
