cd /tmp/k1/w21
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) free $(df --output=avail -m / | tail -1)"
rm -rf /tmp/k1/sd951; mkdir -p /tmp/k1/sd951
cp /tmp/k1/shots-onetree-trial10.ts src/boss/film/shots.ts
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8238 --name arrow --out /tmp/k1/sd951 --tier draft > /tmp/k1/c119-a.log 2>&1; echo "C119 ARROW EXIT $?"
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8238 --name arrow2 --out /tmp/k1/sd951 --tier draft > /tmp/k1/c119-a2.log 2>&1; echo "C119 ARROW2 EXIT $?"
cp /tmp/k1/shots-onetree-trial10-a.ts src/boss/film/shots.ts
node pipeline/change002/zz-cuts.mjs --format preview --frames 8226,8238 --name boss --out /tmp/k1/sd951 --tier draft > /tmp/k1/c119-b.log 2>&1; echo "C119 BOSS EXIT $?"
echo "W21 LEFT ON TRIAL 10 WITH on boss: $(grep -c "on: 'boss', at: \[418, 557\]" src/boss/film/shots.ts)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C119 CHAIN DONE
